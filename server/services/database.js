import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load venue database
const venuesPath = path.join(__dirname, '../data/venues.json');
let venuesDB = { restaurants: [], events: [] };

try {
    const data = fs.readFileSync(venuesPath, 'utf8');
    venuesDB = JSON.parse(data);
} catch (error) {
    console.error('Error loading venues database:', error.message);
}

/**
 * Search restaurants and venues based on criteria
 * @param {Object} criteria - Search parameters
 * @returns {Array} Matching venues
 */
export function searchVenues(criteria = {}) {
    const {
        location,
        occasion,
        mood,
        theme,
        budget,
        cuisine,
        capacity,
        tieUpOnly = false
    } = criteria;

    let results = [...venuesDB.restaurants];

    // Filter by tie-up status
    if (tieUpOnly) {
        results = results.filter(v => v.tieUp === true);
    }

    // Filter by location (case-insensitive partial match)
    if (location) {
        const loc = location.toLowerCase();
        results = results.filter(v =>
            v.location.toLowerCase().includes(loc) ||
            v.address.toLowerCase().includes(loc)
        );
    }

    // Filter by occasion
    if (occasion) {
        results = results.filter(v =>
            v.occasions && v.occasions.some(o =>
                o.toLowerCase().includes(occasion.toLowerCase())
            )
        );
    }

    // Filter by mood/ambiance
    if (mood) {
        results = results.filter(v =>
            v.ambiance && v.ambiance.some(a =>
                a.toLowerCase().includes(mood.toLowerCase())
            )
        );
    }

    // Filter by cuisine/theme
    if (theme || cuisine) {
        const searchTerm = (theme || cuisine).toLowerCase();
        results = results.filter(v => {
            const cuisineMatch = v.cuisine && v.cuisine.some(c =>
                c.toLowerCase().includes(searchTerm)
            );
            const tagMatch = v.tags && v.tags.some(t =>
                t.toLowerCase().includes(searchTerm)
            );
            const descMatch = v.description.toLowerCase().includes(searchTerm);
            return cuisineMatch || tagMatch || descMatch;
        });
    }

    // Filter by budget (convert ₹ symbols to numbers)
    if (budget) {
        const budgetNum = budget.split('₹').length - 1;
        results = results.filter(v => {
            const venueBudget = v.priceRange.split('₹').length - 1;
            return Math.abs(venueBudget - budgetNum) <= 1; // Allow ±1 tier
        });
    }

    // Filter by minimum capacity
    if (capacity) {
        results = results.filter(v => v.capacity >= parseInt(capacity));
    }

    // Score and sort by relevance
    results = results.map(venue => {
        let score = 0;

        // Boost tie-up venues
        if (venue.tieUp) score += 10;

        // Boost highly rated venues
        score += venue.rating * 2;

        // Boost instant confirmation
        if (venue.instantConfirmation) score += 5;

        // Boost by discount amount
        if (venue.discount) score += venue.discount / 5;

        return { ...venue, relevanceScore: score };
    });

    // Sort by relevance score
    results.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return results;
}

/**
 * Search events based on criteria
 * @param {Object} criteria - Search parameters
 * @returns {Array} Matching events
 */
export function searchEvents(criteria = {}) {
    const {
        location,
        occasion,
        preference,
        budget,
        date,
        tieUpOnly = false
    } = criteria;

    let results = [...venuesDB.events];

    // Filter by tie-up status
    if (tieUpOnly) {
        results = results.filter(e => e.tieUp === true);
    }

    // Filter by location
    if (location) {
        const loc = location.toLowerCase();
        results = results.filter(e =>
            e.location.toLowerCase().includes(loc) ||
            e.address.toLowerCase().includes(loc)
        );
    }

    // Filter by occasion
    if (occasion) {
        results = results.filter(e =>
            e.occasions && e.occasions.some(o =>
                o.toLowerCase().includes(occasion.toLowerCase())
            )
        );
    }

    // Filter by preference (search in tags and description)
    if (preference) {
        const pref = preference.toLowerCase();
        results = results.filter(e => {
            const tagMatch = e.tags && e.tags.some(t => t.includes(pref));
            const descMatch = e.description.toLowerCase().includes(pref);
            const nameMatch = e.name.toLowerCase().includes(pref);
            return tagMatch || descMatch || nameMatch;
        });
    }

    // Filter by budget
    if (budget) {
        const budgetNum = budget.split('₹').length - 1;
        results = results.filter(e => {
            const eventBudget = e.priceRange.split('₹').length - 1;
            return Math.abs(eventBudget - budgetNum) <= 1;
        });
    }

    // Filter by date (show events after the given date)
    if (date) {
        const searchDate = new Date(date);
        results = results.filter(e => {
            const eventDate = new Date(e.nextDate);
            return eventDate >= searchDate;
        });
    }

    // Score and sort by relevance
    results = results.map(event => {
        let score = 0;

        if (event.tieUp) score += 10;
        score += event.rating * 2;
        if (event.instantConfirmation) score += 5;
        if (event.discount) score += event.discount / 5;

        return { ...event, relevanceScore: score };
    });

    results.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return results;
}

/**
 * Get venue by ID
 * @param {string} id - Venue ID
 * @returns {Object|null} Venue details
 */
export function getVenueById(id) {
    const venue = venuesDB.restaurants.find(v => v.id === id);
    if (venue) return venue;

    const event = venuesDB.events.find(e => e.id === id);
    return event || null;
}

/**
 * Get all tie-up venues
 * @returns {Object} Restaurants and events with tie-ups
 */
export function getTieUpVenues() {
    return {
        restaurants: venuesDB.restaurants.filter(v => v.tieUp),
        events: venuesDB.events.filter(e => e.tieUp)
    };
}

/**
 * Format venue data for AI consumption
 * @param {Array} venues - Array of venues
 * @returns {Array} Formatted venues
 */
export function formatForAI(venues) {
    return venues.map(v => ({
        type: v.type,
        name: v.name,
        rating: v.rating,
        price: v.priceRange,
        url: v.website || '#',
        address: v.address,
        desc: v.description,
        costHint: v.priceRange,
        tieUp: v.tieUp,
        discount: v.discount ? `${v.discount}% OFF - ${v.discountDetails}` : null,
        bookingEnabled: v.bookingEnabled,
        avgCost: v.avgCostPerPerson || v.ticketPrice
    }));
}

export default {
    searchVenues,
    searchEvents,
    getVenueById,
    getTieUpVenues,
    formatForAI
};
