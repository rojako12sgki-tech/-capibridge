export function LoadingState() {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-300">
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-blue-300 border-t-transparent"
      />
      Loading…
    </div>
  );
}
