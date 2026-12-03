// Suspense boundary for every admin page, so pages can read the session and
// database at request time (required with Cache Components).
export default function AdminLoading() {
  return (
    <div className="flex flex-col gap-gutter-md animate-pulse" aria-busy="true">
      <div className="h-8 w-56 rounded bg-surface-container-high" />
      <div className="h-64 rounded-md bg-surface-container" />
    </div>
  );
}
