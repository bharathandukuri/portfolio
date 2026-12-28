"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  FolderGit2,
  Lock,
  Moon,
  Music2,
  Search,
  Sun,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useTheme } from "next-themes"

import type {
  SearchArticleItem,
  SearchProjectItem,
} from "@/lib/portfolio-repo"
import { useMounted } from "@/hooks/use-mounted"
import { useSmoothScroll } from "./SmoothScroll"

interface CommandSearchModalProps {
  isOpen: boolean
  onClose: () => void
  projects: SearchProjectItem[]
  articles: SearchArticleItem[]
  resumeUrl?: string | null
}

interface SearchEntry {
  id: string
  group: "Pages" | "Projects" | "Articles" | "Theme"
  title: string
  meta: string
  icon: React.ReactNode
  run: () => void
}

function SearchDialogContent({
  onClose,
  projects,
  articles,
  resumeUrl,
}: Omit<CommandSearchModalProps, "isOpen">) {
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  const isDark = mounted ? resolvedTheme === "dark" : true
  const { setScrollLocked } = useSmoothScroll()
  const prefersReducedMotion = useReducedMotion()

  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    setScrollLocked(true)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => {
      window.clearTimeout(timer)
      setScrollLocked(false)
    }
  }, [setScrollLocked])

  const entries = React.useMemo<SearchEntry[]>(
    () => [
      {
        id: "page-about",
        group: "Pages",
        title: "About, Education & Skills",
        meta: "/",
        icon: <Compass className="h-4 w-4 text-tg-accent" />,
        run: () => {
          onClose()
          router.push("/")
        },
      },
      {
        id: "page-projects",
        group: "Pages",
        title: "All Projects",
        meta: "/projects",
        icon: <FolderGit2 className="h-4 w-4 text-tg-accent" />,
        run: () => {
          onClose()
          router.push("/projects")
        },
      },
      {
        id: "page-songs",
        group: "Pages",
        title: "Song of the Day",
        meta: "/songs",
        icon: <Music2 className="h-4 w-4 text-tg-accent" />,
        run: () => {
          onClose()
          router.push("/songs")
        },
      },
      ...(resumeUrl
        ? [
            {
              id: "page-resume",
              group: "Pages" as const,
              title: "CV / Resume",
              meta: "PDF",
              icon: <FileText className="h-4 w-4 text-tg-accent" />,
              run: () => {
                onClose()
                window.open(resumeUrl, "_blank", "noopener,noreferrer")
              },
            },
          ]
        : []),
      {
        id: "page-admin",
        group: "Pages",
        title: "Admin Studio",
        meta: "/admin",
        icon: <Lock className="h-4 w-4 text-tg-accent" />,
        run: () => {
          onClose()
          router.push("/admin")
        },
      },
      ...projects.map((project) => ({
        id: `proj-${project.slug}`,
        group: "Projects" as const,
        title: project.name,
        meta:
          project.tech.length > 0
            ? `${project.tech
                .slice(0, 3)
                .map((t) => `#${t}`)
                .join(" ")} · ${project.year}`
            : project.year,
        icon: <FolderGit2 className="h-4 w-4 text-tg-accent" />,
        run: () => {
          onClose()
          if (project.hasContent) {
            router.push(`/projects/${project.slug}`)
          } else {
            router.push(`/projects?q=${encodeURIComponent(project.name)}`)
          }
        },
      })),
      ...articles.map((post) => ({
        id: `post-${post.slug}`,
        group: "Articles" as const,
        title: post.title,
        meta: post.date,
        icon: <BookOpen className="h-4 w-4 text-tg-muted" />,
        run: () => {
          onClose()
          router.push(`/articles/${post.slug}`)
        },
      })),
      {
        id: "opt-theme",
        group: "Theme",
        title: isDark ? "Switch to Studio Light" : "Switch to Studio Dark",
        meta: "Appearance",
        icon: isDark ? (
          <Sun className="h-4 w-4 text-tg-accent" />
        ) : (
          <Moon className="h-4 w-4 text-tg-accent" />
        ),
        run: () => {
          setTheme(isDark ? "light" : "dark")
          onClose()
        },
      },
    ],
    [articles, isDark, onClose, projects, resumeUrl, router, setTheme]
  )

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      return entries
    }
    return entries.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.meta.toLowerCase().includes(q)
    )
  }, [entries, query])

  const clamped =
    filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1)

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === "ArrowDown") {
        event.preventDefault()
        if (filtered.length > 0) {
          setActiveIndex((prev) => (prev + 1) % filtered.length)
        }
        return
      }
      if (event.key === "ArrowUp") {
        event.preventDefault()
        if (filtered.length > 0) {
          setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
        }
        return
      }
      if (event.key === "Enter" && filtered[clamped]) {
        event.preventDefault()
        filtered[clamped].run()
      }
    },
    [clamped, filtered, onClose]
  )

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.08 : 0.16 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search site"
      className="fixed inset-0 z-[95] flex items-start justify-center bg-black/55 px-3 pt-[max(1rem,6dvh)] pb-4 backdrop-blur-sm sm:px-4 sm:pt-[13dvh]"
    >
      <motion.div
        initial={
          prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.985 }
        }
        transition={{ duration: 0.18, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-xl border-2 border-tg-border bg-tg-bg shadow-2xl"
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-tg-border px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-tg-accent" />
          <input
            ref={inputRef}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            placeholder="Search pages, projects..."
            className="w-full cursor-text bg-transparent text-base text-tg-strong caret-[var(--tg-accent)] placeholder:text-tg-muted focus:outline-none sm:text-sm"
          />
          <kbd className="hidden rounded border border-tg-border px-1.5 py-0.5 font-mono text-[10px] text-tg-muted sm:inline-block">
            esc
          </kbd>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-tg-border px-2 py-0.5 font-mono text-[11px] text-tg-muted sm:hidden"
          >
            Close
          </button>
        </div>

        <div className="max-h-[min(58dvh,420px)] flex-1 overflow-y-auto overscroll-contain p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center font-mono text-xs text-tg-muted">
              Nothing found for “{query}”.
            </div>
          ) : (
            filtered.map((entry, idx) => {
              const active = idx === clamped
              const showGroup =
                idx === 0 || filtered[idx - 1].group !== entry.group
              return (
                <React.Fragment key={entry.id}>
                  {showGroup && (
                    <div className="px-3 pt-2.5 pb-1 font-mono text-[10px] tracking-[0.14em] text-tg-muted uppercase">
                      {entry.group}
                    </div>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={entry.run}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                      active ? "bg-tg-card" : "hover:bg-tg-card/55"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="shrink-0">{entry.icon}</span>
                      <span className="truncate text-sm text-tg-strong">
                        {entry.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-[11px] text-tg-muted">
                        {entry.meta}
                      </span>
                      {active && (
                        <ArrowRight className="h-3.5 w-3.5 text-tg-accent" />
                      )}
                    </div>
                  </button>
                </React.Fragment>
              )
            })
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

export const CommandSearchModal = React.memo(function CommandSearchModal({
  isOpen,
  onClose,
  projects,
  articles,
  resumeUrl,
}: CommandSearchModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <SearchDialogContent
          onClose={onClose}
          projects={projects}
          articles={articles}
          resumeUrl={resumeUrl}
        />
      )}
    </AnimatePresence>
  )
})
