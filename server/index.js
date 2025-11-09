import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { searchYelp } from './services/yelp.js';
import { searchEventbrite } from './services/eventbrite.js';
import { craftRecommendations } from './services/ai.js';
import { sendWhatsApp } from './services/aisensy.js';
import { sendEmail } from './services/email.js';
import { logToSheet } from './services/sheets.js';
import { searchVenues, searchEvents, formatForAI, getVenueById } from './services/database.js';
import pickTop from './utils/pickTop.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// static frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, '../public')));

app.post('/api/party', async (req, res) => {
  try {
    const {
      name, email, phone, location,
      mood, theme, budget, age_group, preference, occasion, event_date
    } = req.body;

    // 1) Search local database first (tie-up venues with discounts)
    console.log('🔍 Searching local database for tie-up venues...');
    const localRestaurants = searchVenues({
      location,
      occasion,
      mood,
      theme,
      budget,
      tieUpOnly: false // Get all, but tie-ups will be scored higher
    });

    const localEvents = searchEvents({
      location,
      occasion,
      preference,
      budget,
      date: event_date,
      tieUpOnly: false
    });

    // Format local results for consistency
    const formattedLocalRestaurants = formatForAI(localRestaurants.slice(0, 5));
    const formattedLocalEvents = formatForAI(localEvents.slice(0, 3));

    console.log(`✅ Found ${formattedLocalRestaurants.length} local restaurants, ${formattedLocalEvents.length} local events`);

    // 2) Optionally fetch external data to supplement (if local results are few)
    let externalYelp = [];
    let externalEventbrite = [];

    if (formattedLocalRestaurants.length < 3) {
      console.log('📡 Fetching additional restaurants from Yelp...');
      externalYelp = await searchYelp({ location, theme, mood, budget });
    }

    if (formattedLocalEvents.length < 2) {
      console.log('📡 Fetching additional events from Eventbrite...');
      externalEventbrite = await searchEventbrite({ location, preference });
    }

    // 3) Merge and pick top candidates (prioritize local tie-ups)
    const allRestaurants = [...formattedLocalRestaurants, ...externalYelp];
    const allEvents = [...formattedLocalEvents, ...externalEventbrite];
    const aggregated = pickTop(allRestaurants, allEvents, 10);

    // 4) AI compose (OpenAI)
    const aiText = await craftRecommendations({
      mood, theme, age_group, budget, location, preference, occasion, event_date,
      aggregated
    });

    // 5) Notifications
    const [waResp, emailResp] = await Promise.all([
      sendWhatsApp({
        apiKey: process.env.AISENSY_API_KEY,
        templateName: process.env.WHATSAPP_TEMPLATE,
        recipientNumber: phone,
        mood: mood || occasion,
        aiText
      }),
      sendEmail({
        to: email,
        subject: `✨ Your Personalized ${occasion || 'Event'} Plan for ${location}`,
        html: `<h3>Hi ${name},</h3><p>Here are your top recommendations for a ${mood || 'memorable'} ${occasion || 'experience'} in ${location}:</p><div style="white-space: pre-wrap; line-height: 1.8;">${aiText.replace(/\n/g, '<br>')}</div><p><strong>💰 Exclusive Discounts:</strong> Many of our partner venues offer special discounts when you book through Party Concierge!</p><p>Enjoy your experience!<br>— The Party Concierge Team �</p>`
      })
    ]);

    // 6) Optional log to Google Sheet
    let sheetOk = null;
    try {
      sheetOk = await logToSheet({
        when: new Date().toISOString(),
        name, email, phone, location, mood, theme, budget, preference, occasion, aiText
      });
    } catch (e) { /* non-fatal */ }

    res.json({
      ok: true,
      aiText,
      wa: waResp,
      email: !!emailResp,
      sheet: sheetOk,
      localResultsCount: formattedLocalRestaurants.length + formattedLocalEvents.length
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err?.message || 'Server error' });
  }
});

// Booking API endpoint
app.post('/api/book', async (req, res) => {
  try {
    const {
      venueId,
      customerName,
      customerEmail,
      customerPhone,
      occasion,
      date,
      time,
      numberOfGuests,
      specialRequests
    } = req.body;

    // Validate required fields
    if (!venueId || !customerName || !customerEmail || !customerPhone || !date) {
      return res.status(400).json({
        ok: false,
        error: 'Missing required fields: venueId, customerName, customerEmail, customerPhone, date'
      });
    }

    // Get venue details
    const venue = getVenueById(venueId);
    if (!venue) {
      return res.status(404).json({ ok: false, error: 'Venue not found' });
    }

    if (!venue.bookingEnabled) {
      return res.status(400).json({ ok: false, error: 'This venue does not accept online bookings' });
    }

    // Create booking record (in real app, save to database)
    const booking = {
      bookingId: `BK${Date.now()}`,
      venueId,
      venueName: venue.name,
      customerName,
      customerEmail,
      customerPhone,
      occasion,
      date,
      time,
      numberOfGuests,
      specialRequests,
      discount: venue.discount || 0,
      discountDetails: venue.discountDetails,
      status: venue.instantConfirmation ? 'Confirmed' : 'Pending',
      bookedAt: new Date().toISOString(),
      totalEstimate: venue.avgCostPerPerson ? venue.avgCostPerPerson * (numberOfGuests || 2) : null
    };

    console.log('📝 Booking created:', booking.bookingId);

    // Send confirmation email
    const confirmationEmail = await sendEmail({
      to: customerEmail,
      subject: `🎉 Booking ${booking.status}: ${venue.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #667eea;">Booking ${booking.status}!</h2>
          <p>Hi ${customerName},</p>
          <p>Your booking at <strong>${venue.name}</strong> is ${booking.status.toLowerCase()}.</p>
          
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Booking Details</h3>
            <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
            <p><strong>Venue:</strong> ${venue.name}</p>
            <p><strong>Date:</strong> ${date}${time ? ` at ${time}` : ''}</p>
            <p><strong>Guests:</strong> ${numberOfGuests || 'Not specified'}</p>
            <p><strong>Occasion:</strong> ${occasion || 'Not specified'}</p>
            ${specialRequests ? `<p><strong>Special Requests:</strong> ${specialRequests}</p>` : ''}
          </div>

          ${venue.discount ? `
            <div style="background: #e8f5e9; padding: 15px; border-radius: 8px; border-left: 4px solid #4caf50;">
              <h3 style="margin-top: 0; color: #2e7d32;">🎊 Exclusive Discount</h3>
              <p><strong>${venue.discount}% OFF</strong> - ${venue.discountDetails}</p>
              <p style="font-size: 0.9em; color: #555;">Show this email at the venue to claim your discount!</p>
            </div>
          ` : ''}

          <div style="margin: 20px 0;">
            <h3>Venue Contact</h3>
            <p><strong>Address:</strong> ${venue.address}</p>
            <p><strong>Phone:</strong> ${venue.phone}</p>
            ${venue.email ? `<p><strong>Email:</strong> ${venue.email}</p>` : ''}
          </div>

          ${!venue.instantConfirmation ? `
            <p style="color: #ff9800;"><strong>Note:</strong> Your booking is pending confirmation. The venue will contact you within 24 hours.</p>
          ` : ''}

          <p>Looking forward to serving you!</p>
          <p>Best regards,<br><strong>Party Concierge Team</strong> ✨</p>
        </div>
      `
    });

    res.json({
      ok: true,
      booking,
      message: venue.instantConfirmation
        ? 'Booking confirmed! Check your email for details.'
        : 'Booking request sent! The venue will confirm within 24 hours.'
    });

  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({ ok: false, error: err?.message || 'Booking failed' });
  }
});

// Get venue details API
app.get('/api/venue/:id', async (req, res) => {
  try {
    const venue = getVenueById(req.params.id);
    if (!venue) {
      return res.status(404).json({ ok: false, error: 'Venue not found' });
    }
    res.json({ ok: true, venue });
  } catch (err) {
    res.status(500).json({ ok: false, error: err?.message || 'Server error' });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Party concierge server running on http://localhost:${process.env.PORT}`);
});
