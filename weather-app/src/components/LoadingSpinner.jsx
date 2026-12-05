// A small spinner that is shown while we wait for the API.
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
