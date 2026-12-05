// Shows the weather data we received from the API.
export default function WeatherCard({ data }) {
  const { name, sys, main, weather, wind } = data;
  const condition = weather[0];
  // OpenWeatherMap sends an icon file. Open-Meteo does not, so we show an emoji instead.
  const iconUrl = condition.icon
    ? `https://openweathermap.org/img/wn/${condition.icon}@2x.png`
    : "";

  return (
    <article className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-xl shadow-black/20 backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">{name}</h2>
          <p className="text-sm text-slate-400">{sys?.country}</p>
        </div>
        {condition.icon ? (
          <img
            src={iconUrl}
            alt={condition.description}
            width="64"
            height="64"
            className="-my-2 h-16 w-16"
          />
        ) : (
          <span className="text-5xl" aria-hidden="true">
            {condition.emoji}
          </span>
        )}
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
          <dd className="mt-1 text-lg font-semibold">
            {Math.round(main.feels_like)}°C
          </dd>
        </div>
        <div className="rounded-xl bg-black/20 p-3">
          <dt className="text-slate-400">Wind</dt>
          <dd className="mt-1 text-lg font-semibold">
            {Math.round(wind.speed * 3.6)} km/h
          </dd>
        </div>
        <div className="rounded-xl bg-black/20 p-3">
          <dt className="text-slate-400">Pressure</dt>
          <dd className="mt-1 text-lg font-semibold">{main.pressure} hPa</dd>
        </div>
      </dl>
    </article>
  );
}
