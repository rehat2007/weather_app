import { useState } from "react";

// The search form keeps the text the user types.
// When the form is submitted, it sends the city name to App.
export default function SearchBar({ onSearch, loading }) {
  const [city, setCity] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = city.trim();

    if (!trimmed) {
      return;
    }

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
