import { getWeatherFromOpenMeteo } from "./openMeteo";

// OpenWeatherMap gives us the weather data for a city.
// The key is read from .env.local. Names must start with VITE_ to work in the browser.
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// Get the current weather for one city.
export async function getWeather(city) {
  // No API key yet? Open-Meteo is free and needs no signup, so the app still works.
  if (!API_KEY) {
    return getWeatherFromOpenMeteo(city);
  }

  // Build the request URL. "metric" means temperatures come back in Celsius.
  const url = new URL(BASE_URL);
  url.searchParams.set("q", city);
  url.searchParams.set("appid", API_KEY);
  url.searchParams.set("units", "metric");

  let response;

  try {
    // fetch only fails when the network fails.
    response = await fetch(url);
  } catch {
    throw new Error("Could not reach the weather service. Check your connection.");
  }

  // A 404 or 500 is still a "successful" fetch, so we have to check the status.
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`No city named "${city}". Check the spelling and try again.`);
    }
    if (response.status === 401) {
      throw new Error("The API key is not active yet. New keys can take up to 2 hours.");
    }
    if (response.status === 429) {
      throw new Error("Too many requests. Wait a minute and try again.");
    }
    throw new Error(`Weather service error (HTTP ${response.status}).`);
  }

  // response.json() is async too, so we return its promise.
  return response.json();
}
