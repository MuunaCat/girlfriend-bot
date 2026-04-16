// This is the main file that runs the morning bot.
// It sends a good morning message every day via email and Discord.

require('dotenv').config(); // load secret values from the .env file
const cron = require('node-cron');        // lets us schedule things to run at a specific time
const nodemailer = require('nodemailer'); // sends emails
const { Client, GatewayIntentBits } = require('discord.js'); // connects to Discord
const { getRandomMessage } = require('./messages'); // picks a random motivational message
const { getWeatherReport } = require('./weather');  // fetches the weather forecast

// Which city to get the weather for (defaults to Vilnius if not set in .env)
const CITY = process.env.CITY || 'Vilnius';

// ─── Send an email ────────────────────────────────────────────────────────────

async function sendEmail(subject, body) {
  // Set up the email sender using Gmail credentials from .env
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  // Send the email to the recipient defined in .env
  await transporter.sendMail({
    from: `"Morning Bot 💌" <${process.env.GMAIL_USER}>`,
    to: process.env.GF_EMAIL,
    subject,
    text: body,
    html: body.replace(/\n/g, '<br>'), // convert newlines to HTML line breaks
  });

  console.log('✅ Email sent');
}

// ─── Send a Discord direct message ───────────────────────────────────────────

async function sendDiscord(message) {
  // Create a temporary Discord bot client just to send the message
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });

  // Wait until the bot is ready, then send the DM and shut the bot down
  await new Promise((resolve, reject) => {
    client.once('ready', async () => {
      try {
        const user = await client.users.fetch(process.env.DISCORD_GF_USER_ID); // find the user
        await user.send(message);
        console.log('✅ Discord DM sent');
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        client.destroy(); // always disconnect the bot when done
      }
    });

    client.once('error', reject);
    client.login(process.env.DISCORD_BOT_TOKEN).catch(reject); // log in with the bot token
  });
}

// ─── Build and send the full morning message ──────────────────────────────────

async function sendMorningMessage() {
  console.log(`\n[${new Date().toLocaleString()}] Sending morning message...`);

  try {
    // Fetch both the random message and the weather at the same time
    const [goodLuck, weather] = await Promise.all([
      Promise.resolve(getRandomMessage()),
      getWeatherReport(CITY, process.env.OPENWEATHER_API_KEY),
    ]);

    // Combine everything into one message
    const message =
      `🌸 Good morning!\n\n` +
      `${goodLuck}\n\n` +
      `─────────────────\n` +
      `${weather.text}`;

    // Email subject includes the weather emoji and temperature
    const emailSubject = `${weather.emoji} Good morning! (${weather.temp}°C in ${CITY})`;

    // Try sending both at the same time; log an error if either one fails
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

// ─── Schedule the message ─────────────────────────────────────────────────────

// Run every day at 07:00 Vilnius time
// You can change CRON_TIME in .env to use a different schedule
const CRON_TIME = process.env.CRON_TIME || '0 7 * * *';

console.log(`🤖 Morning bot started. Scheduled: ${CRON_TIME}`);
console.log(`   Sending to: ${process.env.GF_EMAIL} + Discord`);
console.log(`   City: ${CITY}\n`);

cron.schedule(CRON_TIME, sendMorningMessage, {
  timezone: 'Europe/Vilnius',
});

// Uncomment the line below to test the message immediately when you run the bot:
// sendMorningMessage();
