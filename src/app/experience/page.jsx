import { EXPERIENCE_ITEMS, STACK_GROUPS } from "@/lib/data";

export default function ExperiencePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10 space-y-12">
      {/* Header */}
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Experience
        </h1>
        <p className="text-sm text-muted-foreground">
          Roles, education, and technologies I work with.
        </p>
      </header>

      {/* Clean Minimal Timeline */}
      <section className="relative space-y-8 border-l border-border/70 pl-6">
        {EXPERIENCE_ITEMS.map((item) => {
          const isOngoing = item.period?.toLowerCase().includes("present");
          return (
          <article key={`${item.company}-${item.role}`} className="relative space-y-2.5">
            <span
              aria-hidden="true"
              className={`absolute -left-[29px] top-1.5 h-2 w-2 rounded-full ring-4 ring-background ${
                isOngoing ? "bg-success" : "bg-muted-foreground/50"
              }`}
            />

            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <h2 className="text-sm font-semibold text-foreground">
                {item.role}
              </h2>
              <span className="select-none font-mono text-xs text-muted-foreground shrink-0">
                {item.period}
              </span>
            </div>

            <p className="text-xs text-muted-foreground">
              {item.company}
              <span className="select-none"> · </span>
              {item.location}
            </p>

            <ul className="space-y-1 pt-0.5 text-xs leading-relaxed text-muted-foreground">
              {item.bullets.map((bullet, bIdx) => (
                <li key={bIdx} className="flex gap-2">
                  <span className="text-muted-foreground/50 select-none">–</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-muted/70 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </article>
          );
        })}
      </section>

      {/* Clean Stack Section */}
      <section className="space-y-5 border-t border-border/60 pt-8">
        <h2 className="text-sm font-semibold text-foreground">Stack</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
          {STACK_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <h3 className="select-none font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {group.title}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-muted/60 px-2.5 py-1 text-xs text-foreground/85"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
