import axios from 'axios';

export async function searchEventbrite({ location, preference }) {
  // Mock mode: detect dummy token
  if (process.env.EVENTBRITE_TOKEN === 'dummy-eventbrite-token') {
    console.log('[MOCK] Eventbrite API call - returning mock data');
    return [
      {
        type: 'Event',
        name: 'Jazz Night Under the Stars',
        url: 'https://example.com/jazz-night',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        venue: 'Symphony Hall',
        address: `Downtown ${location}`,
        desc: 'An elegant evening of live jazz featuring world-class musicians in an intimate setting.'
      },
      {
        type: 'Event',
        name: 'Wine & Art Gala',
        url: 'https://example.com/wine-gala',
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        venue: 'Grand Gallery',
        address: `Arts District, ${location}`,
        desc: 'Experience fine wines paired with contemporary art in this exclusive gallery event.'
      }
    ];
  }

  const headers = { Authorization: `Bearer ${process.env.EVENTBRITE_TOKEN}` };
  const params = {
    'location.address': location,
    q: preference || '',
    expand: 'venue',
    sort_by: 'date',
    page: '1'
  };
  const { data } = await axios.get('https://www.eventbriteapi.com/v3/events/search/', { headers, params, timeout: 30000 });
  return (data?.events || []).map(e => ({
    type: 'Event',
    name: e.name?.text || 'Event',
    url: e.url,
    date: e.start?.local,
    venue: e.venue?.name || '',
    address: e.venue?.address?.localized_address_display || '',
    desc: e.summary || e.description?.text?.slice(0, 180) || 'Event'
  }));
}
