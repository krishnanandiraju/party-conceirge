# Party Concierge App

A Node/Express app that:
- fetches restaurants (Yelp) & events (Eventbrite)
- asks OpenAI to curate top 3 picks
- sends WhatsApp (AiSensy) and Email (Gmail)
- optionally logs to Google Sheets

## Quickstart
```bash
cd server
cp .env.example .env
# fill in your keys
npm i
npm run dev
# open http://localhost:8080
```

### API Keys
See `.env.example` for all variables.

### Notes
- If Gmail fails, ensure you use a Gmail **App Password** (2FA required).
- AiSensy requires an approved template; in this sample `{{1}}=mood`, `{{2}}=AI text`.
- Swap the model in `services/ai.js` if you prefer another OpenAI model.
