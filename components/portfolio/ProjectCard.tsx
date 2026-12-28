"use client"

import * as React from "react"
import Link from "next/link"

import type { GardenProject } from "@/data/garden"
import type { ProjectSummary } from "@/lib/portfolio-repo"

interface ProjectCardProps {
  project: GardenProject | ProjectSummary
  showTech?: boolean
  activeTech?: string | null
  onToggleTech?: (tech: string) => void
  className?: string
}

export const ProjectCard = React.memo(function ProjectCard({
  project,
  showTech = false,
  activeTech = null,
  onToggleTech,
  className = "",
}: ProjectCardProps) {
  const hasContent =
    "hasContent" in project
      ? project.hasContent
      : Boolean(project.content?.trim())
  const detailHref = `/projects/${project.slug}`

  return (
    <article
      className={`tg-card tg-card-highlight flex flex-col justify-between p-4 min-[1020px]:p-5 ${className}`}
    >
      <div>
        <div className="flex items-baseline justify-between gap-3">
          {hasContent ? (
            <Link
              href={detailHref}
              className="font-heading text-[1.02rem] font-semibold text-tg-accent decoration-2 underline-offset-4 hover:underline min-[1020px]:text-[1.12rem]"
            >
              {project.name}
            </Link>
          ) : (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="font-heading text-[1.02rem] font-semibold text-tg-accent decoration-2 underline-offset-4 hover:underline min-[1020px]:text-[1.12rem]"
            >
              {project.name}
            </a>
          )}

          <time className="shrink-0 font-mono text-[13px] text-tg-muted tabular-nums">
            {project.year}
          </time>
        </div>

        <p className="mt-2 mb-4 text-[0.95rem] leading-[1.55] text-tg-text min-[1020px]:text-[1rem]">
          {project.tagline}
        </p>

        {showTech && project.tech.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {project.tech.map((tech) => {
              const active = activeTech === tech
              if (onToggleTech) {
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => onToggleTech(tech)}
                    className={`tg-tag cursor-pointer ${
                      active
                        ? "!border-tg-accent !bg-tg-accent/15 !text-tg-accent"
                        : "hover:border-tg-border-hover hover:text-tg-strong"
                    }`}
                  >
                    {tech}
                  </button>
                )
              }
              return (
                <span key={tech} className="tg-tag">
                  {tech}
                </span>
              )
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-5 pt-1">
        {hasContent && (
          <Link
            href={detailHref}
            data-cursor="card"
            data-cursor-label="Read"
            className="text-[0.9rem] font-semibold text-tg-accent underline decoration-[color-mix(in_srgb,var(--tg-accent)_45%,transparent)] decoration-1 underline-offset-[3px] transition-colors hover:decoration-tg-accent"
          >
            Read more
          </Link>
        )}

        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[0.9rem] font-semibold text-tg-accent underline decoration-[color-mix(in_srgb,var(--tg-accent)_45%,transparent)] decoration-1 underline-offset-[3px] transition-colors hover:decoration-tg-accent"
          >
            Demo
          </a>
        )}

        <a
          href={project.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="text-[0.9rem] font-semibold text-tg-accent underline decoration-[color-mix(in_srgb,var(--tg-accent)_45%,transparent)] decoration-1 underline-offset-[3px] transition-colors hover:decoration-tg-accent"
        >
          Source
        </a>
      </div>
    </article>
  )
})
