import axios from 'axios';

export async function searchYelp({ location, theme, mood, budget }) {
  // Mock mode: detect dummy API key
  if (process.env.YELP_API_KEY === 'dummy-yelp-key') {
    console.log('[MOCK] Yelp API call - returning mock data');
    return [
      {
        type: 'Restaurant',
        name: 'The Grand Palazzo',
        rating: 4.5,
        price: '₹₹₹₹',
        url: 'https://example.com/palazzo',
        address: `123 Main St, ${location}`,
        desc: 'Fine Dining, Italian, Contemporary',
        costHint: '₹₹₹₹'
      },
      {
        type: 'Restaurant',
        name: 'Spice Symphony',
        rating: 4.8,
        price: '₹₹₹',
        url: 'https://example.com/spice',
        address: `456 Park Ave, ${location}`,
        desc: 'Indian, Fusion, Modern',
        costHint: '₹₹₹'
      },
      {
        type: 'Restaurant',
        name: 'Ocean Breeze Bistro',
        rating: 4.3,
        price: '₹₹',
        url: 'https://example.com/ocean',
        address: `789 Beach Rd, ${location}`,
        desc: 'Seafood, Mediterranean, Casual',
        costHint: '₹₹'
      }
    ];
  }

  const headers = { Authorization: `Bearer ${process.env.YELP_API_KEY}` };
  const price = normalizeBudgetToYelpPrice(budget); // '1,2,3,4'
  const params = {
    location,
    term: `restaurants, ${theme || ''} ${mood || ''}`.trim(),
    limit: 10,
    price
  };

  const { data } = await axios.get('https://api.yelp.com/v3/businesses/search', { headers, params, timeout: 30000 });
  return (data?.businesses || []).map(b => ({
    type: 'Restaurant',
    name: b.name,
    rating: b.rating,
    price: b.price || '',
    url: b.url,
    address: (b.location?.display_address || []).join(', '),
    desc: b.categories?.map(c => c.title).join(', ') || 'Restaurant',
    costHint: b.price || ''
  }));
}

function normalizeBudgetToYelpPrice(b) {
  // Accepts raw value like '₹₹' or numeric; returns Yelp price tiers
  if (!b) return '1,2,3';
  const num = String(b).replace(/[^1-4]/g, '');
  if (num) return num;
  // Map rough INR strings to yelp price tiers
  const s = String(b).toLowerCase();
  if (s.includes('low') || s.includes('budget')) return '1';
  if (s.includes('mid')) return '2,3';
  if (s.includes('high') || s.includes('lux')) return '4';
  return '1,2,3';
}
