# Party Concierge - Deployment Guide

## 🚀 Deploy to Render

### Step 1: Prepare Git Repository

1. **Initialize Git** (if not already done):
```bash
cd "C:\Users\Atul Kaustubh\OneDrive\Documents\workspaces\party-concierge"
git init
git add .
git commit -m "Initial commit - Party Concierge app"
```

2. **Create GitHub Repository**:
   - Go to https://github.com/new
   - Name: `party-concierge`
   - Keep it public or private
   - Don't initialize with README (we already have files)
   - Click "Create repository"

3. **Push to GitHub**:
```bash
git remote add origin https://github.com/YOUR_USERNAME/party-concierge.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Render

1. **Sign Up/Login**:
   - Go to https://render.com
   - Sign up with GitHub (easiest)

2. **Create New Web Service**:
   - Click "New +" button
   - Select "Web Service"
   - Connect your GitHub account
   - Select the `party-concierge` repository

3. **Configure Build Settings**:
   ```
   Name: party-concierge
   Environment: Node
   Region: Choose closest to you (Singapore for India)
   Branch: main
   Root Directory: server
   Build Command: npm install
   Start Command: npm start
   ```

4. **Set Environment Variables**:
   Click "Advanced" → "Add Environment Variable"
   
   Add these:
   ```
   PORT=3000
   OPENAI_API_KEY=dummy-openai-key-for-local-dev
   YELP_API_KEY=dummy-yelp-key
   EVENTBRITE_TOKEN=dummy-eventbrite-token
   AISENSY_API_KEY=dummy-aisensy-key
   WHATSAPP_TEMPLATE=party_template
   GMAIL_USER=dev@example.com
   GMAIL_APP_PASSWORD=dummy_password
   SHEETS_DOC_ID=1234567890abcdef
   GOOGLE_SERVICE_ACCOUNT_EMAIL=dummy-service@example.iam.gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\ndummy-key-content\n-----END PRIVATE KEY-----\n"
   ```

5. **Deploy**:
   - Click "Create Web Service"
   - Wait 2-3 minutes for deployment
   - Your app will be live at: `https://party-concierge-XXXX.onrender.com`

### Step 3: Test Your Deployed App

Once deployed, visit your URL and test the form!

---

## 🎯 Alternative: Quick Deploy with Render (No GitHub)

If you want to skip GitHub:

1. Create a `.zip` of your project
2. Go to Render → "New +" → "Web Service"
3. Choose "Deploy from Git" but select "Public Git repository"
4. Or use Render's manual upload feature

---

## 💡 Important Notes

- **Free Tier**: App sleeps after 15 mins of inactivity (wakes up in ~30 seconds on first request)
- **Custom Domain**: Can add your own domain in Render settings
- **Logs**: View real-time logs in Render dashboard
- **Updates**: Push to GitHub → Auto-deploys to Render

---

## 🔒 For Production (Replace Dummy Keys)

When ready for production, update environment variables with real API keys:
- OpenAI API key from https://platform.openai.com
- Yelp API key from https://www.yelp.com/developers
- Eventbrite token from https://www.eventbrite.com/platform
- Gmail app password from Google account settings
- WhatsApp/AiSensy credentials

---

## 📞 Need Help?

- Render Docs: https://render.com/docs
- Support: Check Render's community forum
