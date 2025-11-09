import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

export async function sendEmail({ to, subject, html }) {
  if (!to) return false;

  // Mock mode: detect dummy credentials
  if (process.env.GMAIL_USER === 'dev@example.com') {
    console.log('[MOCK] Email send - simulating success');
    console.log(`  To: ${to}`);
    console.log(`  Subject: ${subject}`);
    return 'mock-message-id-12345';
  }

  const info = await transporter.sendMail({
    from: `Luxe Concierge <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html
  });
  return info?.messageId || true;
}
