export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-8 animate-pulse">
      <div className="space-y-3">
        <div className="h-8 w-48 rounded-lg bg-muted" />
        <div className="h-4 w-80 max-w-full rounded-md bg-muted/70" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="h-44 rounded-2xl border border-border/50 bg-muted/40" />
        <div className="h-44 rounded-2xl border border-border/50 bg-muted/40" />
        <div className="h-44 rounded-2xl border border-border/50 bg-muted/40" />
        <div className="h-44 rounded-2xl border border-border/50 bg-muted/40" />
      </div>
    </div>
  );
}
