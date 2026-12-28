"use client"

import * as React from "react"
import Link from "next/link"
import {
  Briefcase,
  Database,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  KeyRound,
  LogOut,
  Moon,
  Music2,
  Sun,
  User,
} from "lucide-react"
import { motion } from "motion/react"
import { useTheme } from "next-themes"

import { ColorSwatchPicker } from "@/components/portfolio/ColorSwatchPicker"
import { RetroFloppyMark } from "@/components/portfolio/GardenSidebar"
import { useGardenAccent } from "@/hooks/use-garden-accent"
import { useMounted } from "@/hooks/use-mounted"

export type AdminTab =
  | "about"
  | "experience"
  | "education-skills"
  | "resume"
  | "projects"
  | "songs"
  | "security"

interface AdminSidebarProps {
  siteName: string
  activeTab: AdminTab
  experienceCount: number
  projectsCount: number
  songsCount: number
  onSelectTab: (tab: AdminTab) => void
  onLogout: () => void
}

const ADMIN_ITEMS: Array<{
  id: AdminTab
  label: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  { id: "about", label: "About & Bio", icon: User },
  { id: "experience", label: "Experience", icon: Briefcase },
  {
    id: "education-skills",
    label: "Education & Skills",
    icon: GraduationCap,
  },
  { id: "resume", label: "CV / Resume", icon: FileText },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "songs", label: "Song of the Day", icon: Music2 },
  { id: "security", label: "Security", icon: KeyRound },
]

export function AdminSidebar({
  siteName,
  activeTab,
  experienceCount,
  projectsCount,
  songsCount,
  onSelectTab,
  onLogout,
}: AdminSidebarProps) {
  const [accent, setAccent] = useGardenAccent()
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  const isDark = mounted ? resolvedTheme === "dark" : true

  const getBadge = (id: AdminTab): number | null => {
    if (id === "experience") return experienceCount
    if (id === "projects") return projectsCount
    if (id === "songs") return songsCount
    return null
  }

  return (
    <>
      {/* Desktop Sticky 260px Admin Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[260px] min-w-[260px] overflow-y-auto border-r border-tg-border bg-tg-sidebar/85 backdrop-blur-xl min-[1020px]:flex min-[1020px]:flex-col">
        <section className="mx-4 mb-4 border-b border-tg-border pb-4">
          <div className="mt-4 flex items-center justify-between gap-2">
            <Link
              href="/admin"
              className="flex items-center gap-2 font-mono text-[15px] leading-none font-semibold whitespace-nowrap text-tg-strong"
            >
              <RetroFloppyMark className="h-5 w-5" />
              <span>admin</span>
            </Link>

            <div className="flex items-center">
              <ColorSwatchPicker accent={accent} onChangeAccent={setAccent} />

              <button
                type="button"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                aria-label="Toggle theme"
                title="Toggle theme"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-tg-muted transition-colors hover:bg-tg-card hover:text-tg-strong"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-lg border border-tg-border bg-tg-bg/70 px-2.5 py-1.5 font-mono text-[11px] text-tg-muted">
            <Database className="h-3.5 w-3.5 shrink-0 text-tg-accent" />
            <span className="truncate">{siteName} · Studio CMS</span>
          </div>
        </section>

        <section className="mx-4 flex-1">
          <div className="mb-2 px-2 font-mono text-[10px] font-semibold tracking-wider text-tg-muted uppercase">
            Manage Content
          </div>

          <nav aria-label="Admin sections" className="flex flex-col gap-1">
            {ADMIN_ITEMS.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              const badge = getBadge(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative -mx-2 flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[15px] transition-colors ${
                    active
                      ? "font-medium text-tg-strong"
                      : "text-tg-text hover:bg-tg-card hover:text-tg-strong"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tg-admin-sidebar-active"
                      transition={{
                        type: "spring",
                        stiffness: 360,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-lg border border-tg-border bg-tg-card shadow-xs"
                    />
                  )}
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-[17px] w-[17px] shrink-0 text-tg-accent" />
                    <span>{item.label}</span>
                  </span>
                  {badge !== null && (
                    <span className="rounded-md border border-tg-border bg-tg-bg px-1.5 py-0.5 font-mono text-[10px] text-tg-muted tabular-nums">
                      {badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </section>

        <div className="mt-auto border-t border-tg-border p-4">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              className="tg-button tg-button-secondary tg-button-small justify-between"
            >
              <span>View Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={onLogout}
              className="tg-button tg-button-secondary tg-button-small justify-between text-tg-muted hover:text-destructive"
            >
              <span>Sign out</span>
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Compact Admin Top Bar */}
      <div className="sticky top-0 z-30 border-b border-tg-border bg-tg-nav-glass px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2.5 backdrop-blur-md sm:px-4 min-[1020px]:hidden">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/admin"
            className="flex min-w-0 items-center gap-2 font-mono text-sm font-semibold text-tg-strong"
          >
            <RetroFloppyMark className="h-4 w-4 shrink-0" />
            <span className="truncate">{siteName} · admin</span>
          </Link>

          <div className="flex shrink-0 items-center gap-1">
            <ColorSwatchPicker accent={accent} onChangeAccent={setAccent} />
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-tg-muted hover:bg-tg-card hover:text-tg-strong"
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <Link
              href="/"
              aria-label="View Live Site"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-tg-border bg-tg-card text-tg-text"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign out"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-tg-border bg-tg-card text-tg-muted hover:text-destructive"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <nav
          aria-label="Mobile admin navigation"
          className="mt-2.5 flex snap-x items-center gap-1.5 overflow-x-auto pb-1"
        >
          {ADMIN_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            const badge = getBadge(item.id)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex shrink-0 snap-start items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "border-tg-accent bg-tg-accent text-tg-accent-text"
                    : "border-tg-border bg-tg-card/80 text-tg-text"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {badge !== null && (
                  <span className="font-mono text-[10px] opacity-80">
                    ({badge})
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>
    </>
  )
}
