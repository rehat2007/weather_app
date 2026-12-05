// Shows a friendly message when something goes wrong.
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
