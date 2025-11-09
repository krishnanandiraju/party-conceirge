# Party Concierge - Local Database & Booking System

## 🎉 New Features Added

### 1. **Local Venue Database**
- JSON-based searchable database with 5 partner restaurants and 3 partner events
- All located in Mumbai with realistic details
- Full-text search capabilities without external dependencies

### 2. **Partner Tie-Up System**
- **Exclusive Discounts**: 10-30% off at partner venues
- **Direct Booking**: Instant confirmation available
- **Priority Treatment**: Partner venues are ranked higher in search results

### 3. **Smart Search Algorithm**
The app now:
1. **Searches local database FIRST** (instant, no API calls)
2. Filters by: location, occasion, mood, theme, budget, cuisine
3. Scores venues based on: rating, discounts, instant confirmation, tie-up status
4. **Falls back to external APIs** (Yelp/Eventbrite) only if local results are insufficient

### 4. **Booking API**
New endpoint: `POST /api/book`

**Request:**
```json
{
  "venueId": "r001",
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "+1234567890",
  "occasion": "Birthday",
  "date": "2025-12-25",
  "time": "19:00",
  "numberOfGuests": 10,
  "specialRequests": "Window seating preferred"
}
```

**Response:**
```json
{
  "ok": true,
  "booking": {
    "bookingId": "BK1699564321",
    "status": "Confirmed",
    "discount": 20,
    "discountDetails": "20% off on food bill",
    ...
  },
  "message": "Booking confirmed! Check your email for details."
}
```

### 5. **Venue Details API**
Get full venue information: `GET /api/venue/:id`

## 📊 Partner Venues

### Restaurants
1. **The Grand Palazzo** (₹₹₹₹) - 20% OFF
   - Italian Fine Dining
   - Romantic, Elegant
   - Capacity: 80

2. **Spice Symphony** (₹₹₹) - 15% OFF + Free Dessert
   - Modern Indian Fusion
   - Vibrant, Fun
   - Capacity: 120

3. **Ocean Breeze Bistro** (₹₹) - 10% OFF + Free Drinks
   - Seafood, Mediterranean
   - Casual, Beach View
   - Capacity: 60

4. **Royale Banquet Hall** (₹₹₹) - 25% OFF on Venue + 10% on Catering
   - Multi-Cuisine Banquet
   - Weddings, Corporate Events
   - Capacity: 300

5. **Zen Garden Restaurant** (₹₹₹) - 12% OFF + Sake Tasting
   - Japanese, Thai
   - Intimate, Zen
   - Capacity: 50

### Events
1. **Jazz & Wine Nights** - 15% OFF couple tickets
   - Every Friday & Saturday
   - Symphony Hall
   - ₹1500/person

2. **Rooftop Sundowner Party** - 20% OFF + Priority Entry
   - Every Sunday
   - Sky Lounge, BKC
   - ₹3000/person

3. **Corporate Networking Mixer** - 30% OFF for groups (5+)
   - Monthly
   - Business Hub
   - ₹800/person

## 🔍 How Search Works

### Priority Ranking
1. **Partner venues** (tieUp: true) get +10 points
2. **High ratings** get +2 points per star
3. **Instant confirmation** gets +5 points
4. **Discount percentage** contributes to score

### Filters Applied
- Location matching (city/address)
- Occasion matching (Birthday, Anniversary, etc.)
- Mood/ambiance matching (Romantic, Vibrant, etc.)
- Budget tier matching (±1 tier tolerance)
- Cuisine/theme keywords
- Minimum capacity requirements
- Event date filtering

## 💡 Benefits

### For Customers
- ✅ Instant results from local partners
- 💰 Exclusive discounts (10-30% OFF)
- 📧 Booking confirmations via email
- ⚡ Many venues offer instant confirmation
- 🎯 Personalized AI recommendations

### For Business
- 📈 Reduced external API costs
- 🤝 Direct customer relationships
- 💵 Commission/revenue from bookings
- 📊 Full control over venue data
- 🚀 Faster response times

## 🚀 Testing

1. **Start server:**
   ```bash
   cd server
   npm run dev
   ```

2. **Open browser:** http://localhost:3000

3. **Try searching for:**
   - **Occasion:** Birthday, Year End Party, Anniversary
   - **Location:** Mumbai
   - **Mood:** Romantic, Vibrant, Elegant
   - **Budget:** ₹₹₹

4. **Look for:** ⭐ PARTNER VENUE/EVENT tags in results with discount information

## 📝 Database Location
`server/data/venues.json` - Easy to add/edit venues without code changes

## 🔧 Future Enhancements
- [ ] Add more cities (Delhi, Bangalore, etc.)
- [ ] Real-time availability checking
- [ ] Payment integration
- [ ] Review system for venues
- [ ] Admin panel to manage venues
- [ ] Elasticsearch for large-scale search
- [ ] Mobile app integration
