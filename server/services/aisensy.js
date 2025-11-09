import axios from 'axios';

export async function sendWhatsApp({ apiKey, templateName, recipientNumber, mood, aiText }) {
  if (!apiKey || !templateName || !recipientNumber) return { sent: false, reason: 'Missing AiSensy config' };

  // Mock mode: detect dummy API key
  if (apiKey === 'dummy-aisensy-key') {
    console.log('[MOCK] WhatsApp send via AiSensy - simulating success');
    return {
      sent: true,
      data: {
        status: 'success',
        message: 'Mock WhatsApp message sent',
        recipient: recipientNumber
      }
    };
  }

  const url = 'https://backend.aisensy.com/api/sendTemplateMessage';
  const payload = {
    campaignName: 'AI_Dining_Event_Suggestions',
    recipientNumber,
    templateName,
    data: {
      '1': mood || 'party',
      '2': aiText
    }
  };

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    Accept: 'application/json'
  };

  try {
    const { data } = await axios.post(url, payload, { headers, timeout: 30000 });
    return { sent: true, data };
  } catch (e) {
    return { sent: false, reason: e?.response?.data || e.message };
  }
}
