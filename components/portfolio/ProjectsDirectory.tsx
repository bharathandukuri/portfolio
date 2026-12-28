"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, RotateCcw, Search, X } from "lucide-react"
import { useReducedMotion } from "motion/react"

import type { ProjectSummary } from "@/lib/portfolio-repo"
import { gsap, useGSAP } from "@/lib/gsap"
import { ProjectCard } from "./ProjectCard"

interface ProjectsDirectoryProps {
  projects: ProjectSummary[]
}

export function ProjectsDirectory({ projects }: ProjectsDirectoryProps) {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get("q") ?? ""
  const initialTag = searchParams.get("tag")
  const prefersReducedMotion = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement | null>(null)

  const [query, setQuery] = React.useState(initialQuery)
  const [selectedTech, setSelectedTech] = React.useState<string | null>(
    initialTag || null
  )
  const [sortBy, setSortBy] = React.useState<"order" | "newest" | "alpha">(
    "order"
  )

  const allTech = React.useMemo(() => {
    const counts = new Map<string, number>()
    projects.forEach((p) => {
      p.tech.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1))
    })
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }))
  }, [projects])

  const filteredProjects = React.useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "")
    const items = projects.filter((project) => {
      if (selectedTech && !project.tech.includes(selectedTech)) {
        return false
      }
      if (!q) {
        return true
      }
      return (
        project.name.toLowerCase().includes(q) ||
        project.tagline.toLowerCase().includes(q) ||
        project.tech.some((t) => t.toLowerCase().includes(q))
      )
    })

    if (sortBy === "order") {
      return items
    }

    return [...items].sort((a, b) => {
      if (sortBy === "alpha") {
        return a.name.localeCompare(b.name)
      }
      return b.year.localeCompare(a.year) || a.name.localeCompare(b.name)
    })
  }, [projects, query, selectedTech, sortBy])

  useGSAP(
    () => {
      if (prefersReducedMotion) {
        return
      }
      gsap.from(".tg-dir-stagger", {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform",
      })
    },
    { scope: rootRef, dependencies: [prefersReducedMotion] }
  )

  const hasActiveFilters = Boolean(query.trim()) || Boolean(selectedTech)

  const resetFilters = React.useCallback(() => {
    setQuery("")
    setSelectedTech(null)
  }, [])

  const handleToggleTech = React.useCallback((tech: string) => {
    setSelectedTech((prev) => (prev === tech ? null : tech))
  }, [])

  const handleClearSearch = React.useCallback(() => {
    setQuery("")
  }, [])

  const handleClearTech = React.useCallback(() => {
    setSelectedTech(null)
  }, [])

  return (
    <div ref={rootRef} className="pt-2 min-[800px]:pt-6">
      {/* Header */}
      <header className="tg-dir-stagger mb-7 border-b border-tg-border pb-6">
        <div className="mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-tg-muted transition-colors hover:text-tg-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to About</span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-[2.2rem] font-bold leading-tight tracking-[-0.03em] text-tg-strong min-[800px]:text-[2.75rem]">
            Projects
          </h1>
          <span className="tg-chip">
            <span className="tg-chip-highlight">{filteredProjects.length}</span>
            <span>of {projects.length}</span>
          </span>
        </div>

        <p className="mt-2 max-w-[65ch] text-[1.05rem] text-tg-muted">
          Filter by hashtag, search by title or stack, and open any project to
          read its full engineering notes or explore the source repository.
        </p>
      </header>

      {/* Search & Hashtag Filter Toolbar */}
      <section
        aria-label="Filter projects"
        className="tg-dir-stagger mb-7 space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tg-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects or #hashtags..."
              aria-label="Search projects"
              className="w-full rounded-lg border border-tg-border bg-tg-card/85 py-2 pl-9 pr-9 text-sm text-tg-strong placeholder:text-tg-muted transition-colors focus:border-tg-accent focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-tg-muted hover:text-tg-strong"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-tg-muted">Sort:</span>
            <div className="inline-flex rounded-lg border border-tg-border bg-tg-card/80 p-0.5">
              {(
                [
                  { id: "order", label: "Featured" },
                  { id: "newest", label: "Newest" },
                  { id: "alpha", label: "A–Z" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSortBy(option.id)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                    sortBy === option.id
                      ? "bg-tg-accent text-tg-accent-text"
                      : "text-tg-muted hover:text-tg-strong"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Hashtag Filter Cloud */}
        {allTech.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleClearTech}
              className={`tg-tag cursor-pointer ${
                !selectedTech
                  ? "!border-tg-accent !bg-tg-accent !text-tg-accent-text"
                  : "hover:border-tg-border-hover hover:text-tg-strong"
              }`}
            >
              all <span className="opacity-75">({projects.length})</span>
            </button>

            {allTech.map(({ name, count }) => {
              const active = selectedTech === name
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleToggleTech(name)}
                  className={`tg-tag cursor-pointer ${
                    active
                      ? "!border-tg-accent !bg-tg-accent/15 !text-tg-accent"
                      : "hover:border-tg-border-hover hover:text-tg-strong"
                  }`}
                >
                  {name} <span className="opacity-65">({count})</span>
                </button>
              )
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-1 inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-xs text-tg-accent hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Results Grid */}
      {filteredProjects.length === 0 ? (
        <div className="tg-card flex flex-col items-center justify-center p-10 text-center">
          <p className="font-heading text-lg font-semibold text-tg-strong">
            No matching projects
          </p>
          <p className="mt-1 text-sm text-tg-muted">
            Try clearing your search query or selecting another hashtag.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="tg-button tg-button-small mt-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 min-[800px]:grid-cols-2 min-[800px]:gap-4">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              showTech
              activeTech={selectedTech}
              onToggleTech={handleToggleTech}
            />
          ))}
        </div>
      )}
    </div>
  )
}
