import { TrophyIcon } from "../../../components/Icons";
import { HsrSpineHero } from "../../../components/HsrSpineBackground";
import { GAMING_LIBRARY } from "@/lib/data";

export default function GamingPage() {
  const featured = GAMING_LIBRARY[0];
  const roster = GAMING_LIBRARY.slice(1);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-8">
      {/* Header */}
      <header className="relative z-30 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Gaming & setup
        </h1>
        <p className="text-sm text-muted-foreground">
          What I play after hours, quick stats, and current rotation.
        </p>
      </header>

      {/* Featured Currently Playing Card */}
      <div className="group relative rounded-2xl border border-border-strong bg-card p-6 sm:py-7 shadow-xs">
        {/* Official HSR Spine 2D Backdrop + Pop-out Character */}
        <HsrSpineHero />

        <div className="relative z-20 flex flex-col gap-4 sm:max-w-[52%]">
          <div className="space-y-1.5">
            <p className="select-none font-mono text-[11px] text-foreground/75">
              #01 · Most Played
            </p>
            <h2 className="text-xl font-bold text-foreground">
              {featured.title}
            </h2>
            <p className="text-xs text-foreground/75">
              {featured.genre}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            {featured.specs.map((spec, idx) => (
              <div key={spec.label} className="flex items-center gap-6">
                {idx > 0 && (
                  <div className="h-7 w-px bg-border-strong" aria-hidden="true" />
                )}
                <div>
                  <p className="select-none font-mono text-[11px] text-foreground/75">
                    {spec.label}
                  </p>
                  <p className="text-base font-bold text-foreground">
                    {spec.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Quick Stat Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: "Total hours", value: "2,000h+" },
          { label: "Delta Force peak", value: "Marshal" },
          {
            label: "Favorite genres",
            value: (
              <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
                <span>RPG</span>
                <span
                  aria-hidden="true"
                  className="select-none font-normal text-muted-foreground"
                >
                  ·
                </span>
                <span>Sandbox</span>
                <span
                  aria-hidden="true"
                  className="select-none font-normal text-muted-foreground"
                >
                  ·
                </span>
                <span>FPS</span>
              </span>
            ),
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 rounded-xl border border-border-strong bg-card p-4 space-y-1 shadow-xs"
          >
            <p className="select-none font-mono text-[11px] text-muted-foreground">
              {stat.label}
            </p>
            <p className="text-lg font-semibold leading-snug text-foreground">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* 2-Column RPG Quest / Roster Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">
            In Rotation
          </h2>
          <span className="select-none font-mono text-[11px] text-muted-foreground">
            {roster.length} Games
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roster.map((game, index) => {
            const isUpcoming = game.status === "Upcoming";

            return (
              <article
                key={game.title}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border border-border-strong bg-card shadow-xs transition-colors hover:border-foreground/30 ${
                  isUpcoming ? "border-dashed" : ""
                }`}
              >
                {/* Cover Banner */}
                <div className="relative h-32 w-full overflow-hidden bg-card">
                  <img
                    src={game.cover}
                    alt={game.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    style={{
                      maskImage:
                        "linear-gradient(to bottom, black 50%, transparent 100%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, black 50%, transparent 100%)",
                    }}
                  />
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between gap-4 p-4 pt-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="select-none font-mono text-[11px] text-muted-foreground">
                        #{String(index + 2).padStart(2, "0")}
                      </span>
                      <h3 className="text-sm font-semibold text-foreground">
                        {game.title}
                      </h3>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {game.genre}
                    </p>
                  </div>

                  {/* RPG Stats */}
                  <div className="grid grid-cols-2 gap-3 border-t border-border pt-3">
                    {game.specs.slice(0, 2).map((spec) => (
                      <div key={spec.label} className="min-w-0 space-y-0.5">
                        <p className="select-none font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          {spec.label}
                        </p>
                        <p className="flex items-center gap-1 text-xs font-medium text-foreground">
                          {spec.label === "Peak Rank" && (
                            <TrophyIcon className="h-3 w-3 shrink-0 text-warning" />
                          )}
                          <span className="truncate">{spec.value}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
