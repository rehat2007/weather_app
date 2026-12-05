# Day 2 — Weather App (React + Tailwind CSS)

Search for a city and show its current temperature, humidity, and weather condition using the free OpenWeatherMap API.

**Stack:** React 19 (Vite 8) · Tailwind CSS v4 · OpenWeatherMap *Current Weather* API
**Time:** ~60–90 minutes
**What you practice:** `fetch` + `async/await`, loading/error states, conditional rendering, component props, env variables.

> This guide was tested against Vite 8, React 19 and Tailwind 4.3 (December 2026). It builds cleanly with `npm run build`.

---

## 0. What you are building

```
┌──────────────────────────────┐
│          Weather Now         │
│  [ Try Tokyo or Lagos ] [Search]
│                              │
│  ┌────────────────────────┐  │
│  │ Tokyo          🌤️      │  │
│  │ JP                     │  │
│  │ 24°C                   │  │
│  │ scattered clouds       │  │
│  │ ┌────────┐ ┌────────┐  │  │
│  │ │Humidity│ │Feels   │  │  │
│  │ │  62%   │ │ 26°C   │  │  │
│  │ └────────┘ └────────┘  │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

**The flow you are implementing:**

```
SearchBar (form submit)
   └─> App.search(city)
         ├─ set status = "loading"          → <LoadingSpinner />
         ├─ await getWeather(city)          (fetch)
         ├─ success → save data, status = "success" → <WeatherCard />
         └─ failure → save message, status = "error"  → <ErrorMessage />
```

---

## 1. Prerequisites

- **Node.js 20.19+ or 22.12+** — check with `node -v`
- A code editor (VS Code) and a terminal (PowerShell is fine)
- A free [OpenWeatherMap account](https://home.openweathermap.org/users/sign_up)

Open a terminal in your repo folder:

```powershell
cd C:\web_dev\weather_app
```

---

## 2. Scaffold the React app

```powershell
npm create vite@latest weather-app -- --template react
cd weather-app
npm install
npm run dev
```

Open the printed URL (usually http://localhost:5173). You should see the Vite + React starter page.

> **Building directly in this repo root instead?** Run `npm create vite@latest . -- --template react`. When it says the directory is not empty, choose **Ignore files and continue**. Never choose **Remove existing files** — that would delete this guide and `.git`.
>
> The rest of this guide assumes you are inside the `weather-app` folder.

Stop the server with `Ctrl+C` when you are ready to continue.

---

## 3. Add Tailwind CSS v4

Tailwind v4 needs **no `tailwind.config.js` and no PostCSS file** — just a Vite plugin and one CSS import. If a tutorial tells you to run `npx tailwindcss init` or write `@tailwind base;`, that is v3.

```powershell
npm install tailwindcss @tailwindcss/vite
```

Replace **`vite.config.js`**:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

Replace **`src/index.css`** completely:

```css
@import "tailwindcss";

html {
  color-scheme: dark;
}
```

Restart `npm run dev` (Vite config changes are not hot-reloaded).

---

## 4. Clean the starter template

Delete:

- `src/App.css`
- everything in `src/assets/` (the React/Vite logos)
- `public/icons.svg` (optional)

Replace **`src/App.jsx`** with a placeholder so you start from a clean slate:

```jsx
export default function App() {
  return <h1 className="p-8 text-3xl font-bold text-sky-400">Weather app</h1>;
}
```

Update the title in **`index.html`**:

```html
<title>Weather Now</title>
```

**Checkpoint:** the browser shows “Weather app” in large blue text. If it is big but not blue, Tailwind is not wired correctly — re-check step 3.

---

## 5. Get the API key and store it safely

1. Sign in at [openweathermap.org](https://home.openweathermap.org/), open **API keys**, and copy your default key.
2. In the project root (next to `package.json`, **not** inside `src/`), create **`.env.local`**:

```env
VITE_OPENWEATHER_API_KEY=paste_your_key_here
```

No quotes, no spaces, no semicolon.

3. Open `.gitignore` and make sure these lines are present (the Vite template ignores `*.local`, but be explicit):

```gitignore
.env
.env.local
```

4. Confirm Git ignores it:

```powershell
git check-ignore -v .env.local
```

**Rules that trip everyone up:**

| Rule | Why |
| --- | --- |
| Name must start with `VITE_` | Only `VITE_*` variables are exposed to browser code. |
| Restart the dev server after editing `.env.local` | Env files are read at startup. |
| New keys can take up to ~2 hours to activate | A `401` right after signup is normal — wait and retry. |

> **Security note:** anything starting with `VITE_` is compiled into the JavaScript sent to the browser. Anyone can read it. That is acceptable for a free, rate-limited learning key — but in a real product, call the API from a small server/serverless function and keep the key there.

> **No key handy?** The app built in this repo automatically falls back to Open-Meteo (Appendix A) when the key is empty, so it runs without any signup. The steps below still describe the OpenWeatherMap path — add the key whenever you have one.

---

## 6. Test the API *before* writing React code

Open this URL in your browser, replacing `YOUR_KEY`:

```text
https://api.openweathermap.org/data/2.5/weather?q=London&appid=YOUR_KEY&units=metric
```

You should get JSON containing:

```json
{
  "name": "London",
  "sys": { "country": "GB" },
  "main": { "temp": 21.4, "feels_like": 21.1, "humidity": 64, "pressure": 1012 },
  "weather": [{ "description": "scattered clouds", "icon": "03d" }],
  "wind": { "speed": 4.1 }
}
```

Debugging tip: if this URL fails, React is not the problem. Fix the key or the city name first.

- `401` → key wrong or not active yet
- `404` → city spelling; try `London,GB` or `Springfield,US`
- Forgetting `units=metric` gives **Kelvin** (e.g. `294`), a classic bug.

---

## 7. Data layer — `src/api/weather.js`

Create the file and paste:

```js
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

export async function getWeather(city) {
  if (!API_KEY) {
    throw new Error(
      "API key is missing. Add VITE_OPENWEATHER_API_KEY to .env.local and restart the dev server.",
    );
  }

  const url = new URL(BASE_URL);
  url.searchParams.set("q", city);
  url.searchParams.set("appid", API_KEY);
  url.searchParams.set("units", "metric");

  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Could not reach the weather service. Check your connection.");
  }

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

  return response.json();
}
```

Why it is written this way:

- `fetch` **does not throw** on `404`/`500`. It only rejects on network failure. So you must check `response.ok` yourself.
- `URL` + `searchParams` encode the city for you (`São Paulo` works without manual escaping).
- The function converts every failure into a normal JavaScript `Error`, so the UI has exactly one error path.
- `return response.json()` — `json()` is also async; returning the promise from an `async` function is fine.
- Never read OWM's `cod` field: it is sometimes the string `"404"` and sometimes the number `404`. HTTP status is more reliable.

---

## 8. Build the UI components

Create this structure:

```text
src/
├─ api/
│  └─ weather.js
├─ components/
│  ├─ SearchBar.jsx
│  ├─ WeatherCard.jsx
│  ├─ LoadingSpinner.jsx
│  └─ ErrorMessage.jsx
├─ App.jsx
├─ index.css
└─ main.jsx
```

### 8.1 `src/components/SearchBar.jsx`

```jsx
import { useState } from "react";

export default function SearchBar({ onSearch, loading }) {
  const [city, setCity] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full gap-2">
      <label htmlFor="city" className="sr-only">
        City name
      </label>
      <input
        id="city"
        type="text"
        value={city}
        onChange={(event) => setCity(event.target.value)}
        placeholder="Try Tokyo or Lagos"
        autoComplete="off"
        className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30"
      />
      <button
        type="submit"
        disabled={loading || !city.trim()}
        className="rounded-xl bg-sky-500 px-5 py-3 font-semibold text-white transition hover:bg-sky-400 focus:ring-2 focus:ring-sky-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "..." : "Search"}
      </button>
    </form>
  );
}
```

- The component owns the **input text**; the parent owns the **request**. `onSearch` is a prop callback.
- `onSubmit` (not `onClick`) makes the **Enter key** work for free.
- `sr-only` label keeps it accessible without visible clutter; `min-w-0` stops flexbox from overflowing on mobile.

### 8.2 `src/components/WeatherCard.jsx`

```jsx
export default function WeatherCard({ data }) {
  const { name, sys, main, weather, wind } = data;
  const condition = weather[0];
  const iconUrl = `https://openweathermap.org/img/wn/${condition.icon}@2x.png`;

  return (
    <article className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-xl shadow-black/20 backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">{name}</h2>
          <p className="text-sm text-slate-400">{sys?.country}</p>
        </div>
        <img
          src={iconUrl}
          alt={condition.description}
          width="64"
          height="64"
          className="-my-2 h-16 w-16"
        />
      </div>

      <p className="mt-4 text-6xl font-bold tracking-tight">
        {Math.round(main.temp)}
        <span className="align-top text-2xl text-slate-400">°C</span>
      </p>
      <p className="mt-1 capitalize text-slate-300">{condition.description}</p>

      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-black/20 p-3">
          <dt className="text-slate-400">Humidity</dt>
          <dd className="mt-1 text-lg font-semibold">{main.humidity}%</dd>
        </div>
        <div className="rounded-xl bg-black/20 p-3">
          <dt className="text-slate-400">Feels like</dt>
          <dd className="mt-1 text-lg font-semibold">{Math.round(main.feels_like)}°C</dd>
        </div>
        <div className="rounded-xl bg-black/20 p-3">
          <dt className="text-slate-400">Wind</dt>
          <dd className="mt-1 text-lg font-semibold">{Math.round(wind.speed * 3.6)} km/h</dd>
        </div>
        <div className="rounded-xl bg-black/20 p-3">
          <dt className="text-slate-400">Pressure</dt>
          <dd className="mt-1 text-lg font-semibold">{main.pressure} hPa</dd>
        </div>
      </dl>
    </article>
  );
}
```

- `Math.round()` because raw API temperatures have decimals (`21.43`).
- `wind.speed` is **m/s** in metric mode, so `* 3.6` converts to km/h.
- `capitalize` turns “scattered clouds” into “Scattered clouds”.
- Glassmorphism comes from three utilities: `bg-white/10`, `backdrop-blur`, `border-white/10`.

### 8.3 `src/components/LoadingSpinner.jsx`

```jsx
export default function LoadingSpinner() {
  return (
    <div
      className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-10"
      role="status"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-sky-400" />
      <p className="text-sm text-slate-400">Fetching the latest weather...</p>
    </div>
  );
}
```

`role="status"` tells screen readers that this is a live status update.

### 8.4 `src/components/ErrorMessage.jsx`

```jsx
export default function ErrorMessage({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-400/30 bg-red-500/10 p-6 text-center"
    >
      <p className="font-medium text-red-200">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg bg-red-400/20 px-4 py-2 text-sm font-semibold text-red-100 transition hover:bg-red-400/30"
      >
        Try again
      </button>
    </div>
  );
}
```

---

## 9. Wire up state and conditional rendering — `src/App.jsx`

This is the heart of the lesson. Replace `App.jsx` with:

```jsx
import { useState } from "react";
import SearchBar from "./components/SearchBar";
import WeatherCard from "./components/WeatherCard";
import LoadingSpinner from "./components/LoadingSpinner";
import ErrorMessage from "./components/ErrorMessage";
import { getWeather } from "./api/weather";

export default function App() {
  // "idle" | "loading" | "success" | "error"
  const [status, setStatus] = useState("idle");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [lastCity, setLastCity] = useState("");

  async function search(city) {
    setStatus("loading");
    setError("");
    setLastCity(city);

    try {
      const data = await getWeather(city);
      setWeather(data);
      setStatus("success");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-950 via-sky-950 to-slate-900 px-4 py-12 text-slate-100 sm:py-20">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <header className="text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Weather Now
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Search any city for current conditions.
          </p>
        </header>

        <SearchBar onSearch={search} loading={status === "loading"} />

        <section
          aria-live="polite"
          aria-busy={status === "loading"}
          className="space-y-4"
        >
          {status === "idle" && (
            <p className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-slate-400">
              Type a city name above to get started.
            </p>
          )}

          {status === "loading" && <LoadingSpinner />}

          {status === "error" && (
            <ErrorMessage message={error} onRetry={() => search(lastCity)} />
          )}

          {status === "success" && weather && <WeatherCard data={weather} />}
        </section>
      </div>
    </main>
  );
}
```

### Why a single `status` instead of `isLoading` + `isError`

Four booleans can create impossible states (`isLoading && isError`, or neither one). One `status` value means **exactly one** of the four branches can render. This is sometimes called a “state machine” and it is the pattern to reach for in real apps.

### What `await` actually does

```js
async function search(city) {
  setStatus("loading");                  // 1. spinner appears immediately
  try {
    const data = await getWeather(city); // 2. function pauses here, UI stays responsive
    setWeather(data);                    // 3. re-render with data
    setStatus("success");                // 4. re-render with the card
  } catch (err) {
    setError(err.message);               // 5. errors thrown in step 2 land here
    setStatus("error");                  // 6. re-render with the error box
  }
}
```

`await` pauses **this function**, not the page. React keeps painting and the user can still type.

### Conditional rendering refresher

```jsx
{status === "loading" && <LoadingSpinner />}
```

If the left side is falsy, React renders nothing. All four branches are mutually exclusive, so the UI can never show a spinner and an error at once.

`aria-live="polite"` announces the result to screen readers; `aria-busy` marks the region as updating.

---

## 10. Test checklist

Run:

```powershell
npm run dev
```

- [ ] Search `London` → card with city, country, °C, humidity, condition, icon
- [ ] Press **Enter** in the input → also searches
- [ ] Empty input → Search button is disabled
- [ ] Search `asdfghjkl` → friendly “No city named…” message, no crash
- [ ] Click **Try again** → repeats the last search
- [ ] DevTools → Network → throttle to **Slow 3G** → spinner is visible
- [ ] DevTools → Network → **Offline** → search → connection error message (not a crash)
- [ ] Narrow the window to ~375 px → layout still fits, no horizontal scroll
- [ ] `Tab` through the page → focus ring is visible on input and buttons
- [ ] Console has no errors
- [ ] `npm run build` succeeds, and `npm run preview` works

---

## 11. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Page has no Tailwind styling | Plugin or import missing | Check `vite.config.js` has `tailwindcss()`, `index.css` has `@import "tailwindcss";`, restart dev server |
| `401 Invalid API key` | Wrong key, key not active, or server not restarted | Re-copy key, wait up to 2 h, restart `npm run dev` |
| `404` for a real city | Ambiguous or misspelled name | Use `City,CC` (e.g. `Paris,FR`) or add autocomplete |
| `Cannot read properties of undefined (reading '0')` | Rendering the card before data exists | Guard with `status === "success" && weather` (already done above) |
| Temperature shows ~294° | `units=metric` missing | Check the `searchParams.set("units", "metric")` line |
| `import.meta.env.VITE_...` is `undefined` | Typo, missing `VITE_` prefix, or stale server | Rename variable, restart server, file must be in project root |
| CORS error | Almost never OWM; usually a malformed URL or a proxy | Paste the API URL in a browser tab to isolate it |
| Works locally, `401` in production | Env var not set on the host | Add it in Vercel/Netlify settings and **redeploy** |
| `429` | Rate limit | Wait a minute |
| Blank white page | JavaScript runtime error | Open DevTools → Console |

---

## 12. Bonus upgrades (same project, new skills)

**a) °C / °F toggle — no extra API call.** The API stays metric; convert in the UI:

```jsx
// App.jsx
const [unit, setUnit] = useState("C");
```

```jsx
// WeatherCard.jsx receives unit
const toDisplay = (celsius) =>
  Math.round(unit === "C" ? celsius : (celsius * 9) / 5 + 32);
```

Render `toDisplay(main.temp)` / `toDisplay(main.feels_like)` and put a small `°C | °F` button in the header.

**b) Recent searches with `localStorage`.**

```jsx
const [recent, setRecent] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("recentCities")) ?? [];
  } catch {
    return [];
  }
});
```

Update it inside `search()` and keep the newest 5:

```js
setRecent((prev) =>
  [city, ...prev.filter((c) => c.toLowerCase() !== city.toLowerCase())].slice(0, 5),
);
```

Render them as clickable chips that call `search(chip)`.

**c) “Use my location”.** Ask the browser, then fetch by coordinates:

```js
navigator.geolocation.getCurrentPosition(
  async ({ coords }) => {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${coords.latitude}&lon=${coords.longitude}&appid=${API_KEY}&units=metric`,
    );
    // ...same error handling as getWeather
  },
  () => setError("Location permission denied."),
);
```

Add a `getWeatherByCoords(lat, lon)` function to `weather.js` instead of duplicating logic in the component.

**d) City suggestions.** Use OWM Geocoding:

```text
https://api.openweathermap.org/geo/1.0/direct?q=lon&limit=5&appid=KEY
```

Fetch on input change (debounce ~300 ms) and render a dropdown.

**e) 5-day forecast.** Add a second card from:

```text
https://api.openweathermap.org/data/2.5/forecast?q=London&units=metric&appid=KEY
```

`list` contains 3-hour steps; group them by date and pick the midday entry.

**f) Dynamic background.** Map `condition.main` (`Clear`, `Clouds`, `Rain`, `Snow`, `Thunderstorm`, `Mist`) to different gradient classes on `<main>`.

**g) Cancel stale requests (advanced).** Pass an `AbortController` signal to `fetch`, abort the previous request when a new search starts, and ignore `AbortError`. This is what a `useEffect`-driven search looks like in production.

---

## 13. Deploy

1. Push the project to GitHub (confirm `.env.local` is **not** in the repo).
2. **Vercel** (or Netlify) → *Add New Project* → import the repo.
   - If the app lives in `weather-app/`, set **Root Directory** to `weather-app`.
   - Framework preset: **Vite**. Build: `npm run build`. Output: `dist`.
3. Add an environment variable in the host dashboard:
   `VITE_OPENWEATHER_API_KEY` = your key (Production + Preview).
4. Deploy, then test the live URL with a valid and an invalid city.
5. Env vars are injected at **build time** — after changing one, redeploy.

---

## Appendix A — No API key? Use Open-Meteo

Open-Meteo is free, keyless, and CORS-enabled, so it works straight from the browser. Use it if OpenWeatherMap signup or key activation blocks you.

```js
export async function getWeatherOpenMeteo(city) {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
  );
  const geo = await geoRes.json();
  if (!geo.results?.length) throw new Error(`No city named "${city}".`);

  const { latitude, longitude, name, country_code } = geo.results[0];

  const wxRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,weather_code,wind_speed_10m` +
      `&wind_speed_unit=ms&timezone=auto`,
  );
  const wx = await wxRes.json();
  const now = wx.current;

  return {
    name,
    sys: { country: country_code },
    main: {
      temp: now.temperature_2m,
      feels_like: now.apparent_temperature,
      humidity: now.relative_humidity_2m,
      pressure: Math.round(now.surface_pressure),
    },
    weather: [{ description: describe(now.weather_code), icon: null }],
    wind: { speed: now.wind_speed_10m }, // m/s, so WeatherCard's km/h math still works
  };
}

const WMO = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Rime fog",
  51: "Light drizzle", 53: "Drizzle", 55: "Dense drizzle",
  61: "Light rain", 63: "Rain", 65: "Heavy rain", 66: "Freezing rain", 67: "Freezing rain",
  71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
  80: "Light showers", 81: "Showers", 82: "Violent showers",
  85: "Snow showers", 86: "Snow showers",
  95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Thunderstorm with hail",
};

const describe = (code) => WMO[code] ?? "Unknown";
```

The returned object matches the shape `WeatherCard` expects, so you can swap the import in `App.jsx`. The icon is `null`, so change the image line in `WeatherCard` to:

```jsx
{condition.icon ? (
  <img src={iconUrl} alt={condition.description} width="64" height="64" className="-my-2 h-16 w-16" />
) : (
  <span className="text-5xl" aria-hidden="true">🌤️</span>
)}
```

---

## Appendix B — Concept recap

| Concept | Where you used it |
| --- | --- |
| `fetch` + `URLSearchParams` | `src/api/weather.js` |
| `async` / `await` | `search()` and `getWeather()` |
| `try` / `catch` | Turning network + HTTP failures into a message |
| HTTP status codes | `404` city, `401` key, `429` rate limit |
| `useState` | Four pieces of state in `App`, input text in `SearchBar` |
| Controlled input | `value={city}` + `onChange` |
| Props / callbacks | `onSearch`, `data`, `message`, `onRetry` |
| Conditional rendering | The four `status` branches |
| Loading UX | Spinner shown *before* the request resolves |
| Error UX | Human-readable message + retry action |
| Env variables | `VITE_OPENWEATHER_API_KEY` in `.env.local` |
| Accessibility | `<label class="sr-only">`, `role="alert"`, `aria-live`, `alt` text |
| Responsive design | `max-w-md`, `px-4`, `grid-cols-2`, `sm:` breakpoints |

**Done when:** you can explain, without looking, why `if (!response.ok)` is required and why one `status` variable beats three booleans.
