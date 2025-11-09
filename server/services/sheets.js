import { GoogleSpreadsheet } from 'google-spreadsheet';

// For service account JSON, set: GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY
// Or just skip this module if Sheets logging is not needed.

export async function logToSheet(row) {
  const docId = process.env.SHEETS_DOC_ID;
  if (!docId || !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) return null;

  // Mock mode: detect dummy credentials
  if (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL === 'dummy-service@example.iam.gserviceaccount.com') {
    console.log('[MOCK] Google Sheets logging - simulating success');
    console.log(`  Logged: ${row.name} - ${row.email} - ${row.location}`);
    return true;
  }

  const doc = new GoogleSpreadsheet(docId);
  await doc.useServiceAccountAuth({
    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n')
  });
  await doc.loadInfo();
  const exists = doc.sheetsByTitle['Recommendations_Log'];
  const sheet = exists || await doc.addSheet({
    title: 'Recommendations_Log', headerValues: [
      'Timestamp', 'Name', 'Email', 'Phone', 'Location', 'Mood', 'Theme', 'Budget', 'Preference', 'AIText'
    ]
  });
  await sheet.addRow([
    new Date().toISOString(),
    row.name, row.email, row.phone, row.location, row.mood, row.theme, row.budget, row.preference, row.aiText
  ]);
  return true;
}
