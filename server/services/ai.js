import OpenAI from 'openai';

// Always initialize client - OpenAI SDK will accept dummy keys that look valid
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-dummy-key-for-local-development-testing'
});

export async function craftRecommendations(payload) {
  const { mood, theme, age_group, budget, location, preference, aggregated } = payload;

  // Mock mode: detect dummy API key
  if (process.env.OPENAI_API_KEY === 'dummy-openai-key-for-local-dev') {
    console.log('[MOCK] OpenAI API call - returning mock recommendations');

    // Highlight tie-up venues in mock response
    const tieUpVenues = aggregated.filter(v => v.tieUp);
    const hasTieUps = tieUpVenues.length > 0;

    return `Based on your preferences for a ${mood || 'memorable'} ${occasion || 'evening'} in ${location}, here are my top 3 curated recommendations:

1️⃣ *Name:* The Grand Palazzo${hasTieUps ? ' ⭐ PARTNER VENUE' : ''}
   *Type:* Restaurant
   *Description:* An exquisite fine dining destination featuring Italian and contemporary cuisine in an elegant setting with impeccable service.
   *Why it fits:* Perfect for your ${mood || 'special'} mood with its sophisticated ambiance and ${theme || 'elegant'} inspired menu. Ideal for ${age_group || 'all'} guests.
   *Approx. cost:* ${budget || '₹₹₹'}
   ${hasTieUps ? '*💰 EXCLUSIVE: 20% OFF on food bill + Direct booking available!*' : ''}
   *Link:* https://example.com/palazzo

2️⃣ *Name:* Jazz Night Under the Stars${hasTieUps ? ' ⭐ PARTNER EVENT' : ''}
   *Type:* Event
   *Description:* An elegant evening of live jazz featuring world-class musicians in an intimate setting at Symphony Hall.
   *Why it fits:* This event captures the ${mood || 'vibrant'} vibe you're looking for and complements your ${preference || 'entertainment'} preference beautifully.
   *Date:* ${event_date || 'Next week'}
   ${hasTieUps ? '*💰 EXCLUSIVE: 15% OFF on couple tickets + Priority entry!*' : ''}
   *Link:* https://example.com/jazz-night

3️⃣ *Name:* Spice Symphony${hasTieUps ? ' ⭐ PARTNER VENUE' : ''}
   *Type:* Restaurant
   *Description:* Modern Indian fusion restaurant offering innovative dishes that blend traditional flavors with contemporary techniques.
   *Why it fits:* A fantastic choice for ${theme || 'fusion'} dining with creative menu options that suit your ${budget || 'moderate'} budget.
   *Approx. cost:* ${budget || '₹₹₹'}
   ${hasTieUps ? '*💰 EXCLUSIVE: 15% OFF + Complimentary dessert!*' : ''}
   *Link:* https://example.com/spice

${hasTieUps ? '\n🎉 *Special Note:* Our partner venues offer exclusive discounts and instant booking through Party Concierge. Book directly to save more!' : ''}

Enjoy your curated experience! ✨`;
  }

  const system = 'You are a premium event concierge who crafts personalized, elegant suggestions. IMPORTANT: When venues have tieUp=true and discount information, prominently highlight these as "⭐ PARTNER VENUE/EVENT" and emphasize the exclusive discounts and direct booking benefits. Format discount information clearly.';
  const user = `User preferences: Mood: ${mood}, Theme: ${theme}, Age group: ${age_group}, Budget: ${budget}, Location: ${location}, Preference: ${preference}, Occasion: ${occasion || 'celebration'}, Date: ${event_date || 'flexible'}. 

Based on this data: ${JSON.stringify(aggregated).slice(0, 12000)}, select the top 3-5 best matches. 

IMPORTANT: Many venues have tieUp=true with discount percentages and discountDetails. For these partner venues:
- Mark them clearly as "⭐ PARTNER VENUE" or "⭐ PARTNER EVENT"  
- Highlight their exclusive discount offers prominently
- Mention they offer direct booking through our platform
- Emphasize the savings

Format each as:

1️⃣ *Name:* ... ⭐ PARTNER VENUE (if tieUp=true)
   *Type:* Restaurant/Event/Banquet
   *Description:* ...
   *Why it fits:* ...
   *Approx. cost:* ₹...
   *💰 EXCLUSIVE DISCOUNT:* [discount details if available]
   *Link:* ...

Keep tone warm, concise, and emphasize value for money on partner venues.`;

  const resp = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.8,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ]
  });
  return resp.choices?.[0]?.message?.content?.trim() || 'No suggestions available.';
}
