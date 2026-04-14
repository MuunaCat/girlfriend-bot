require('dotenv').config();
const cron = require('node-cron');
const nodemailer = require('nodemailer');
const { Client, GatewayIntentBits } = require('discord.js');
const { getRandomMessage } = require('./messages');
const { getWeatherReport } = require('./weather');

const CITY = process.env.CITY || 'Vilnius';

// ─── Email ────────────────────────────────────────────────────────────────────

async function sendEmail(subject, body) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: `"Morning Bot 💌" <${process.env.GMAIL_USER}>`,
    to: process.env.GF_EMAIL,
    subject,
    text: body,
    html: body.replace(/\n/g, '<br>'),
  });

  console.log('✅ Email sent');
}

// ─── Discord ──────────────────────────────────────────────────────────────────

async function sendDiscord(message) {
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });

  await new Promise((resolve, reject) => {
    client.once('ready', async () => {
      try {
        const user = await client.users.fetch(process.env.DISCORD_GF_USER_ID);
        await user.send(message);
        console.log('✅ Discord DM sent');
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        client.destroy();
      }
    });

    client.once('error', reject);
    client.login(process.env.DISCORD_BOT_TOKEN).catch(reject);
  });
}

// ─── Main send function ───────────────────────────────────────────────────────

async function sendMorningMessage() {
  console.log(`\n[${new Date().toLocaleString()}] Sending morning message...`);

  try {
    const [goodLuck, weather] = await Promise.all([
      Promise.resolve(getRandomMessage()),
      getWeatherReport(CITY, process.env.OPENWEATHER_API_KEY),
    ]);

    const message =
      `🌸 Good morning!\n\n` +
      `${goodLuck}\n\n` +
      `─────────────────\n` +
      `${weather.text}`;

    const emailSubject = `${weather.emoji} Good morning! (${weather.temp}°C in ${CITY})`;

    const results = await Promise.allSettled([
      sendEmail(emailSubject, message),
      sendDiscord(message),
    ]);

    results.forEach((r, i) => {
      const name = i === 0 ? 'Email' : 'Discord';
      if (r.status === 'rejected') {
        console.error(`❌ ${name} failed:`, r.reason?.message || r.reason);
      }
    });

  } catch (err) {
    console.error('❌ Fatal error:', err.message);
  }
}

// ─── Schedule ─────────────────────────────────────────────────────────────────

// Run every day at 07:00 Vilnius time (EET = UTC+2, EEST = UTC+3)
// node-cron uses server local time — adjust if your PC is not in Vilnius timezone
const CRON_TIME = process.env.CRON_TIME || '0 7 * * *';

console.log(`🤖 Morning bot started. Scheduled: ${CRON_TIME}`);
console.log(`   Sending to: ${process.env.GF_EMAIL} + Discord`);
console.log(`   City: ${CITY}\n`);

cron.schedule(CRON_TIME, sendMorningMessage, {
  timezone: 'Europe/Vilnius',
});

// Uncomment to test immediately on startup:
// sendMorningMessage();
