// Fetches the current weather for a city and formats it into a readable message.

const axios = require('axios'); // makes HTTP requests (like fetching data from the internet)

// Maps weather condition names to matching emojis
const WEATHER_ICONS = {
  Thunderstorm: '⛈️',
  Drizzle:      '🌦️',
  Rain:         '🌧️',
  Snow:         '❄️',
  Clear:        '☀️',
  Clouds:       '☁️',
  Mist:         '🌫️',
  Fog:          '🌫️',
  Haze:         '🌫️',
  Dust:         '💨',
  Wind:         '💨',
};

async function getWeatherReport(city, apiKey) {
  // Build the API URL and fetch the weather data
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
  const res = await axios.get(url);
  const d = res.data;

  // Pull the values we need out of the response
  const condition  = d.weather[0].main;
  const desc       = d.weather[0].description;
  const temp       = Math.round(d.main.temp);
  const feelsLike  = Math.round(d.main.feels_like);
  const humidity   = d.main.humidity;
  const windSpeed  = Math.round(d.wind.speed * 3.6); // convert m/s to km/h
  const icon       = WEATHER_ICONS[condition] || '🌤️';

  // Pick a clothing tip based on how cold or warm it is
  let tip = '';
  if (temp <= 0)       tip = 'Bundle up — it\'s freezing out there! 🧥🧣';
  else if (temp <= 8)  tip = 'Wear a warm coat today! 🧥';
  else if (temp <= 14) tip = 'A jacket would be a good idea. 🧤';
  else if (temp <= 20) tip = 'Light layers should do the trick. 👕';
  else                 tip = 'Nice and warm — enjoy it! 😎';

  // Add an umbrella reminder if rain is expected
  const rainWarning = ['Rain', 'Drizzle', 'Thunderstorm'].includes(condition)
    ? '\n☔ Don\'t forget an umbrella!'
    : '';

  // Return the formatted text and some individual values for the email subject
  return {
    text:
      `${icon} ${city} Weather\n` +
      `${temp}°C (feels like ${feelsLike}°C)\n` +
      `${desc.charAt(0).toUpperCase() + desc.slice(1)}, ${humidity}% humidity, wind ${windSpeed} km/h\n` +
      `${tip}${rainWarning}`,
    emoji: icon,
    temp,
    condition,
    rainWarning: !!rainWarning,
  };
}

module.exports = { getWeatherReport };
