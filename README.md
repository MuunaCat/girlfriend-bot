# Morning Bot 💌

> ⚠️ **UNFINISHED** — work in progress

Sends a personalised good morning message every day via **email** and **Discord DM**.  
Includes a random motivational quote and a live weather report for Vilnius.

## What it does

- Runs on a daily schedule (07:00 Vilnius time by default)
- Picks a random good morning message from `messages.js`
- Fetches current weather from OpenWeatherMap
- Sends everything as an email and a Discord DM

## What's missing / TODO

- [ ] Web UI to manage the message list without editing code
- [ ] Support for multiple cities or recipients
- [ ] Option to personalise messages per day of the week
- [ ] Better error notifications if a send fails

## Setup

1. Copy `.env.example` to `.env` and fill in all values
2. `npm install`
3. `node bot.js`

## Environment variables

| Variable | What it is |
|---|---|
| `GMAIL_USER` | Your Gmail address |
| `GMAIL_APP_PASSWORD` | Gmail app password (not your real password) |
| `GF_EMAIL` | Email address to send to |
| `DISCORD_BOT_TOKEN` | Your Discord bot token |
| `DISCORD_GF_USER_ID` | Discord user ID of the recipient |
| `OPENWEATHER_API_KEY` | OpenWeatherMap API key |
| `CITY` | City for weather (default: Vilnius) |
| `CRON_TIME` | Cron schedule (default: `0 7 * * *`) |
