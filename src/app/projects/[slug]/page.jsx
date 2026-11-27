import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  GitHubIcon,
  TerminalIcon,
} from "../../../../components/Icons";
import { ProjectScreenshotSlider } from "../../../../components/ProjectScreenshotSlider";
import { PROJECTS } from "@/lib/data";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

async function ProjectDetailContent({ params }) {
  const { slug } = await params;
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const project = PROJECTS[index];
  const nextProject = PROJECTS[(index + 1) % PROJECTS.length];
  const lightShots = [project.screenshot, ...(project.gallery || [])].filter(
    Boolean
  );
  const darkShots = [
    project.darkScreenshot,
    ...(project.darkGallery || []),
  ].filter(Boolean);
  const screenshots = lightShots.map((src, i) => ({
    light: src,
    dark: darkShots[i] || src,
  }));

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-8">
      {/* Back */}
      <div>
        <Link
          href="/projects"
          className="group select-none inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>All projects</span>
        </Link>
      </div>

      {/* Header */}
      <header className="space-y-4">
        <div className="flex items-center gap-3">
          {project.icon ? (
            <img
              src={project.icon}
              alt={`${project.name} icon`}
              className="h-9 w-9 shrink-0 object-contain"
            />
          ) : project.iconName === "terminal" ? (
            <TerminalIcon className="h-7 w-7 shrink-0 text-muted-foreground" />
          ) : null}
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {project.name}
          </h1>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground max-w-2xl">
          {project.tagline}
        </p>

        {(project.url || project.repoUrl) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="group select-none inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
              >
                <span>Visit</span>
                <ArrowUpRightIcon className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="select-none inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>GitHub (LTSC)</span>
              </a>
            )}
          </div>
        )}
      </header>

      {/* Hero Screenshot Slider */}
      {screenshots.length > 0 ? (
        <ProjectScreenshotSlider
          images={screenshots}
          projectName={project.name}
        />
      ) : (
        <div className="flex aspect-video w-full items-center justify-center rounded-2xl border border-border/70 bg-muted/40">
          <span className="font-mono text-xs text-muted-foreground">
            Project Preview / Hero Screenshot Placeholder
          </span>
        </div>
      )}

      {/* 2-Column Split: 65% Prose / 35% Sticky Metadata */}
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-foreground">Overview</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {project.overview ||
                `Overview of ${project.name}: architecture, design decisions, and implementation.`}
            </p>
          </section>

          {project.highlights?.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">
                Key Highlights
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                {project.highlights.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Sticky Metadata */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="sticky top-16 space-y-5">
            <div className="space-y-1">
              <p className="select-none text-xs text-muted-foreground">Status</p>
              <p className="text-sm font-semibold text-foreground">
                {project.status === "active"
                  ? "Active · In development"
                  : project.status === "acquired"
                    ? "Acquired"
                    : "Archived"}
              </p>
            </div>

            {project.timeline && (
              <div className="space-y-1">
                <p className="select-none text-xs text-muted-foreground">Timeline</p>
                <p className="text-sm font-semibold text-foreground">
                  {project.timeline}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <p className="select-none text-xs text-muted-foreground">Built with</p>
              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="select-none rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Next Project Footer */}
      {PROJECTS.length > 1 && (
        <div className="border-t border-border/60 pt-6 flex justify-end">
          <Link
            href={`/projects/${nextProject.slug}`}
            className="group select-none inline-flex items-center gap-2 rounded-xl border border-border-strong bg-card px-4 py-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>Next: {nextProject.name}</span>
            <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      )}
    </div>
  );
}

export default function ProjectDetailPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-6 py-10 space-y-8 animate-pulse">
          <div className="h-4 w-24 rounded-md bg-muted" />
          <div className="space-y-3">
            <div className="h-9 w-56 rounded-lg bg-muted" />
            <div className="h-4 w-96 max-w-full rounded-md bg-muted/70" />
            <div className="flex gap-2 pt-1">
              <div className="h-7 w-20 rounded-full bg-muted" />
              <div className="h-7 w-28 rounded-full bg-muted/70" />
            </div>
          </div>
          <div className="aspect-video w-full rounded-2xl bg-muted/60" />
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-3">
              <div className="h-5 w-28 rounded-md bg-muted" />
              <div className="h-4 w-full rounded-md bg-muted/70" />
              <div className="h-4 w-5/6 rounded-md bg-muted/70" />
            </div>
            <div className="w-full lg:w-64 space-y-4">
              <div className="h-12 w-full rounded-lg bg-muted/60" />
              <div className="h-20 w-full rounded-lg bg-muted/60" />
            </div>
          </div>
        </div>
      }
    >
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
