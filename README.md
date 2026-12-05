# Weather Now

A small weather app built with **React**, **Vite** and **Tailwind CSS**.
Type a city name and see its current temperature, humidity and weather condition.

## Features

- Search for any city (press Enter or click **Search**)
- Shows temperature, "feels like", humidity, wind and pressure
- Loading spinner while the request is running
- Friendly error message with a **Try again** button
- Works without an API key thanks to a free Open-Meteo fallback
- Responsive layout and accessible form/live regions

## Tech stack

- React 19
- Vite 8
- Tailwind CSS 4 (with the official Vite plugin)
- [OpenWeatherMap](https://openweathermap.org/api) or [Open-Meteo](https://open-meteo.com/) for data

## Run it

```powershell
npm install
npm run dev
```

Open the URL that Vite prints (usually http://localhost:5173).

**No API key is required.** If `VITE_OPENWEATHER_API_KEY` is empty, the app
automatically uses Open-Meteo, which is free and needs no signup.

### Use OpenWeatherMap instead (optional)

1. Copy `.env.example` to `.env.local`.
2. Paste your key:

   ```env
   VITE_OPENWEATHER_API_KEY=your_key_here
   ```

3. Restart the dev server (`Ctrl+C`, then `npm run dev`).

You can get a free key at <https://home.openweathermap.org/api_keys>.
New keys can take up to 2 hours to activate.

> **Security note:** variables starting with `VITE_` are included in the
> JavaScript sent to the browser, so the key is public. That is fine for a
> free learning project. For a real product, call the API from a server or a
> serverless function and keep the key there.

## Project structure

```text
src/
├─ api/
│  ├─ weather.js        # chooses OpenWeatherMap or Open-Meteo
│  └─ openMeteo.js      # keyless fallback (geocoding + forecast)
├─ components/
│  ├─ SearchBar.jsx     # input + submit button
│  ├─ WeatherCard.jsx   # the result card
│  ├─ LoadingSpinner.jsx
│  └─ ErrorMessage.jsx
├─ App.jsx              # state and conditional rendering
├─ index.css            # Tailwind import
└─ main.jsx
```

## How it works

1. `SearchBar` keeps the input text and calls `onSearch(city)` on submit.
2. `App` sets `status` to `"loading"` and calls `getWeather(city)`.
3. `getWeather` uses OpenWeatherMap if a key exists, otherwise Open-Meteo.
4. On success, `App` saves the data and sets `status` to `"success"`.
5. On failure, `App` saves the error message and sets `status` to `"error"`.
6. Only one of the four states is rendered: idle, loading, error or the card.

Using one `status` value instead of several booleans means the page can never
show a spinner and an error at the same time.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run oxlint |

## Deploy

1. Push the project to GitHub.
2. Import the repo in Vercel or Netlify.
3. Leave the **Root Directory** at the repository root — the app lives at the top level.
4. Build command: `npm run build`. Output directory: `dist`.
5. (Optional) Add `VITE_OPENWEATHER_API_KEY` in the host's environment settings.
6. Deploy and test with a valid and an invalid city.

Environment variables are read at build time, so redeploy after changing one.
