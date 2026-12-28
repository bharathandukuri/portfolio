"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, ExternalLink, Home } from "lucide-react"

import {
  MarkdownPreview,
  toggleTaskAtLine,
} from "@/components/markdown-preview"
import type { GardenProject } from "@/data/garden"
import type { ProjectSummary } from "@/lib/portfolio-repo"
import { GitHubGlyph } from "./SocialGlyphs"

interface ProjectDetailViewProps {
  project: GardenProject
  prevProject: GardenProject | ProjectSummary | null
  nextProject: GardenProject | ProjectSummary | null
}

export function ProjectDetailView({
  project,
  prevProject,
  nextProject,
}: ProjectDetailViewProps) {
  const [markdown, setMarkdown] = React.useState(project.content)

  const handleToggleTask = React.useCallback((line: number) => {
    setMarkdown((prev) => toggleTaskAtLine(prev, line))
  }, [])

  return (
    <article className="pt-2 min-[800px]:pt-6">
      <nav
        aria-label="Project navigation"
        className="mb-6 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 font-mono text-xs text-tg-muted">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-tg-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Projects</span>
          </Link>
          <span>/</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 transition-colors hover:text-tg-accent"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
        </div>

        <time className="font-mono text-xs text-tg-muted tabular-nums">
          {project.year}
        </time>
      </nav>

      <header className="mb-7 border-b border-tg-border pb-6">
        <h1 className="font-heading text-[2rem] leading-[1.15] font-bold tracking-[-0.025em] text-tg-strong min-[800px]:text-[2.6rem]">
          {project.name}
        </h1>

        <p className="mt-3 max-w-[65ch] text-[1.05rem] leading-[1.6] text-tg-muted">
          {project.tagline}
        </p>

        {project.tech.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.tech.map((tag) => (
              <Link
                key={tag}
                href={`/projects?tag=${encodeURIComponent(tag)}`}
                className="tg-tag transition-colors hover:border-tg-accent hover:text-tg-accent"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="tg-button tg-button-secondary tg-button-small"
          >
            <GitHubGlyph className="h-3.5 w-3.5" />
            <span>Source Code</span>
          </a>

          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="tg-button tg-button-small bg-tg-accent text-tg-accent-text hover:opacity-90"
            >
              <span>Live Demo</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </header>

      {markdown.trim() ? (
        <div className="tg-card overflow-hidden">
          <MarkdownPreview
            content={markdown}
            font="sans"
            typesetClassName="typeset-docs max-w-[48em]"
            showCodeLineNumbers
            onToggleTask={handleToggleTask}
          />
        </div>
      ) : (
        <div className="tg-card p-8 text-center text-sm text-tg-muted">
          No detailed writeup has been added for this project yet.
        </div>
      )}

      {(prevProject || nextProject) && (
        <nav
          aria-label="Adjacent projects"
          className="mt-8 grid grid-cols-1 gap-3 border-t border-tg-border pt-6 sm:grid-cols-2"
        >
          {prevProject ? (
            <Link
              href={`/projects/${prevProject.slug}`}
              className="tg-card tg-card-highlight group flex flex-col items-start gap-1 p-4 text-left"
            >
              <span className="inline-flex items-center gap-1 font-mono text-xs text-tg-muted">
                <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
                <span>Previous</span>
              </span>
              <span className="font-heading text-sm font-semibold text-tg-strong transition-colors group-hover:text-tg-accent">
                {prevProject.name}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextProject && (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="tg-card tg-card-highlight group flex flex-col items-end gap-1 p-4 text-right"
            >
              <span className="inline-flex items-center gap-1 font-mono text-xs text-tg-muted">
                <span>Next</span>
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="font-heading text-sm font-semibold text-tg-strong transition-colors group-hover:text-tg-accent">
                {nextProject.name}
              </span>
            </Link>
          )}
        </nav>
      )}
    </article>
  )
}
