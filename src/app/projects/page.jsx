import Link from "next/link";
import { ArrowUpRightIcon, FolderIcon, TerminalIcon } from "../../../components/Icons";
import { PROJECTS } from "@/lib/data";

const STATUS_BADGE = {
  active: {
    label: "Active",
    dot: "bg-success",
    pill: "border-success/30 bg-success/10 text-success",
  },
  acquired: {
    label: "Acquired",
    dot: "bg-link",
    pill: "border-link/30 bg-link/10 text-link",
  },
  archived: {
    label: "Archived",
    dot: "bg-muted-foreground",
    pill: "border-border bg-muted text-muted-foreground",
  },
};

export default function ProjectsPage() {
  const sections = [
    { title: "Active", status: "active" },
    { title: "Got acquired", status: "acquired" },
    { title: "Archived", status: "archived" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-10">
      {/* Header */}
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Side projects
        </h1>
        <p className="text-sm text-muted-foreground">
          Experiments, products, and tools built over the years.
        </p>
      </header>

      {/* Categorized 2-Column Grids */}
      <div className="space-y-10">
        {sections.map(({ title, status }) => {
          const items = PROJECTS.filter((p) => p.status === status);
          if (items.length === 0) return null;
          const badge = STATUS_BADGE[status];

          return (
            <section key={status} className="space-y-4">
              <h2 className="text-sm font-semibold text-foreground">{title}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {items.map((project) => (
                  <Link
                    key={project.slug}
                    href={`/projects/${project.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-border-strong bg-card p-5 shadow-xs transition-colors hover:border-foreground/30 hover:bg-muted/60"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {project.icon ? (
                            <img
                              src={project.icon}
                              alt={`${project.name} icon`}
                              className="h-10 w-10 shrink-0 object-contain"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center">
                              {project.iconName === "terminal" ? (
                                <TerminalIcon className="h-8 w-8 text-muted-foreground" />
                              ) : (
                                <FolderIcon className="h-8 w-8 text-muted-foreground" />
                              )}
                            </div>
                          )}
                          <div>
                            <h3 className="text-sm font-semibold text-foreground">
                              {project.name}
                            </h3>
                            <span
                              className={`mt-1 select-none inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.pill}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${badge.dot}`}
                              />
                              {badge.label}
                            </span>
                          </div>
                        </div>
                        <ArrowUpRightIcon className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                      </div>

                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {project.tagline}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-border/50">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="select-none rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
