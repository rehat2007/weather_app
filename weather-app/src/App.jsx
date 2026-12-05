import { useState } from "react";
import SearchBar from "./components/SearchBar";
import WeatherCard from "./components/WeatherCard";
import LoadingSpinner from "./components/LoadingSpinner";
import ErrorMessage from "./components/ErrorMessage";
import { getWeather } from "./api/weather";

export default function App() {
  // One status is easier than three booleans.
  // It can be: "idle", "loading", "success" or "error".
  const [status, setStatus] = useState("idle");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [lastCity, setLastCity] = useState("");

  // Get the weather for a city and update the page.
  async function search(city) {
    setStatus("loading");
    setError("");
    setLastCity(city);

    try {
      // await pauses this function until the API answers.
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
          {/* Only one of these blocks can show at a time. */}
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
