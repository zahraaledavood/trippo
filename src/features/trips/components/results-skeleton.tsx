export function ResultsSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">…</span>
      <ul aria-hidden className="space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <li
            key={i}
            className="flex animate-pulse items-center gap-5 rounded-2xl border border-line bg-white p-5"
          >
            <div className="h-12 w-12 rounded-2xl bg-ink/10" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-32 rounded bg-ink/10" />
              <div className="h-4 w-48 rounded bg-ink/10" />
            </div>
            <div className="h-10 w-36 rounded-xl bg-ink/10" />
          </li>
        ))}
      </ul>
    </div>
  );
}