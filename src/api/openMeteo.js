// Open-Meteo is a free weather API that does not need an API key.
// We use it automatically when VITE_OPENWEATHER_API_KEY is not set,
// so the app still works out of the box.

// Open-Meteo sends a number (WMO code) for the weather.
// This table turns that number into a description and an emoji.
const WEATHER_CODES = {
  0: { description: "clear sky", emoji: "☀️" },
  1: { description: "mainly clear", emoji: "🌤️" },
  2: { description: "partly cloudy", emoji: "⛅" },
  3: { description: "overcast", emoji: "☁️" },
  45: { description: "fog", emoji: "🌫️" },
  48: { description: "rime fog", emoji: "🌫️" },
  51: { description: "light drizzle", emoji: "🌦️" },
  53: { description: "drizzle", emoji: "🌦️" },
  55: { description: "dense drizzle", emoji: "🌧️" },
  61: { description: "light rain", emoji: "🌧️" },
  63: { description: "rain", emoji: "🌧️" },
  65: { description: "heavy rain", emoji: "🌧️" },
  66: { description: "freezing rain", emoji: "🌧️" },
  67: { description: "freezing rain", emoji: "🌧️" },
  71: { description: "light snow", emoji: "🌨️" },
  73: { description: "snow", emoji: "❄️" },
  75: { description: "heavy snow", emoji: "❄️" },
  77: { description: "snow grains", emoji: "🌨️" },
  80: { description: "light showers", emoji: "🌦️" },
  81: { description: "showers", emoji: "🌧️" },
  82: { description: "violent showers", emoji: "⛈️" },
  85: { description: "snow showers", emoji: "🌨️" },
  86: { description: "snow showers", emoji: "🌨️" },
  95: { description: "thunderstorm", emoji: "⛈️" },
  96: { description: "thunderstorm with hail", emoji: "⛈️" },
  99: { description: "thunderstorm with hail", emoji: "⛈️" },
};

function describeWeatherCode(code) {
  const condition = WEATHER_CODES[code];

  if (condition) {
    return condition;
  }

  return { description: "unknown", emoji: "🌡️" };
}

// A small helper so both requests have the same error messages.
async function fetchJson(url) {
  let response;

  try {
    response = await fetch(url);
  } catch {
    throw new Error("Could not reach the weather service. Check your connection.");
  }

  if (!response.ok) {
    throw new Error(`Weather service error (HTTP ${response.status}).`);
  }

  return response.json();
}

export async function getWeatherFromOpenMeteo(city) {
  // 1. Find the coordinates of the city.
  const geoData = await fetchJson(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
  );

  if (!geoData.results || geoData.results.length === 0) {
    throw new Error(`No city named "${city}". Check the spelling and try again.`);
  }

  const place = geoData.results[0];

  // 2. Get the current weather for those coordinates.
  // wind_speed_unit=ms keeps the wind speed the same as OpenWeatherMap.
  const weatherData = await fetchJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,weather_code,wind_speed_10m` +
      `&wind_speed_unit=ms&timezone=auto`,
  );

  const current = weatherData.current;
  const condition = describeWeatherCode(current.weather_code);

  // Return the same shape as OpenWeatherMap, so WeatherCard does not need to change.
  return {
    name: place.name,
    sys: { country: place.country_code },
    main: {
      temp: current.temperature_2m,
      feels_like: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      pressure: Math.round(current.surface_pressure),
    },
    weather: [
      {
        description: condition.description,
        icon: null,
        emoji: condition.emoji,
      },
    ],
    wind: { speed: current.wind_speed_10m },
  };
}
