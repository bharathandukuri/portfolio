"use client"

import * as React from "react"
import Link from "next/link"
import { useReducedMotion } from "motion/react"

import type { ProjectSummary } from "@/lib/portfolio-repo"
import { gsap, useGSAP } from "@/lib/gsap"
import { ProjectCard } from "./ProjectCard"

function GitHubHeadingMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 shrink-0 fill-tg-strong"
      aria-hidden="true"
    >
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33c.85 0 1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
    </svg>
  )
}

interface ProjectsGridSectionProps {
  projects: ProjectSummary[]
}

export const ProjectsGridSection = React.memo(function ProjectsGridSection({
  projects,
}: ProjectsGridSectionProps) {
  const prefersReducedMotion = useReducedMotion()
  const sectionRef = React.useRef<HTMLElement | null>(null)
  const pinnedProjects = React.useMemo(
    () =>
      projects
        .filter((project) => project.highlight)
        .sort((a, b) => (a.pinnedOrder ?? 0) - (b.pinnedOrder ?? 0)),
    [projects]
  )

  useGSAP(
    () => {
      if (prefersReducedMotion) {
        return
      }

      gsap.from(".tg-project-card", {
        y: 20,
        opacity: 0,
        duration: 0.58,
        stagger: 0.07,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 86%",
          once: true,
        },
      })
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  )

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="scroll-mt-8 pb-6 min-[800px]:pb-8"
    >
      <header className="mb-5">
        <div className="flex items-center gap-4">
          <h2 className="m-0 flex items-center gap-3 font-heading text-[1.6rem] font-bold tracking-tight text-tg-strong min-[600px]:text-[1.9rem]">
            <GitHubHeadingMark />
            <span>Projects</span>
          </h2>

          <Link
            href="/projects"
            className="tg-button tg-button-secondary tg-button-small"
          >
            All Projects
          </Link>
        </div>

        <p className="mt-2 max-w-[65ch] text-[1.05rem] text-tg-muted">
          Pinned projects and engineering builds.
        </p>
      </header>

      {pinnedProjects.length === 0 ? (
        <div className="tg-card p-6 text-sm text-tg-muted">
          No pinned projects yet. Explore{" "}
          <Link href="/projects" className="text-tg-accent underline">
            all projects
          </Link>
          .
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 min-[800px]:grid-cols-2 min-[800px]:gap-4 min-[1360px]:grid-cols-3">
          {pinnedProjects.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              className="tg-project-card"
            />
          ))}
        </div>
      )}
    </section>
  )
})
