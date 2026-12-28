"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { FileText, Mail, Moon, Search, Sun } from "lucide-react"
import { motion } from "motion/react"
import { useTheme } from "next-themes"

import type { AccentColorId } from "@/data/garden"
import type { PortfolioProfileData } from "@/lib/portfolio-repo"
import type { DailySong } from "@/lib/songs-repo"
import { MinimalMarkdown } from "@/components/minimal-markdown"
import { useMounted } from "@/hooks/use-mounted"
import { ColorSwatchPicker } from "./ColorSwatchPicker"
import { SidebarSongWidget } from "./SidebarSongWidget"
import { GitHubGlyph, LinkedInGlyph } from "./SocialGlyphs"

export type GardenSectionId = "about" | "projects" | "songs"

interface GardenSidebarProps {
  profile: PortfolioProfileData
  currentSong: DailySong | null
  accent: AccentColorId
  onChangeAccent: (accent: AccentColorId) => void
  onOpenSearch: () => void
}

export function RetroFloppyMark({
  className = "h-5 w-5",
}: {
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="2.5"
        fill="var(--tg-accent)"
      />
      <rect x="7" y="3" width="9" height="6" fill="var(--tg-bg)" />
      <rect x="12" y="4.5" width="2" height="3" fill="var(--tg-accent)" />
      <rect x="6" y="12.5" width="12" height="6.5" rx="1" fill="var(--tg-bg)" />
      <line
        x1="8"
        y1="15"
        x2="16"
        y2="15"
        stroke="var(--tg-accent)"
        strokeWidth="1.2"
      />
    </svg>
  )
}

function NavProjectsGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-[22px] w-[22px] shrink-0"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2"
        fill="var(--tg-card-alt)"
        stroke="var(--tg-border-hover)"
        strokeWidth="1.5"
      />
      <path
        d="M8 10L6 12L8 14"
        stroke="var(--tg-accent)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 10L18 12L16 14"
        stroke="var(--tg-accent)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="13"
        y1="9"
        x2="11"
        y2="15"
        stroke="var(--tg-text)"
        strokeOpacity="0.6"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

const NAV_ITEMS: Array<{
  id: GardenSectionId
  href: string
  label: string
  icon: React.ReactNode
}> = [
  {
    id: "about",
    href: "/",
    label: "About me",
    icon: <RetroFloppyMark className="h-[22px] w-[22px] shrink-0" />,
  },
  {
    id: "projects",
    href: "/projects",
    label: "Projects",
    icon: <NavProjectsGlyph />,
  },
]

export const GardenSidebar = React.memo(function GardenSidebar({
  profile,
  currentSong,
  accent,
  onChangeAccent,
  onOpenSearch,
}: GardenSidebarProps) {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  const isDark = mounted ? resolvedTheme === "dark" : true

  const handleToggleTheme = React.useCallback(() => {
    setTheme(isDark ? "light" : "dark")
  }, [isDark, setTheme])

  const resumeUrl = React.useMemo(
    () =>
      profile.resume
        ? profile.resume.sourceType === "url" && profile.resume.externalUrl
          ? profile.resume.externalUrl
          : `/api/resume?v=${encodeURIComponent(profile.resume.updatedAt)}`
        : null,
    [profile.resume]
  )

  const activeSection: GardenSectionId | null = pathname.startsWith("/admin")
    ? null
    : pathname.startsWith("/songs")
      ? "songs"
      : pathname.startsWith("/projects") || pathname.startsWith("/articles")
        ? "projects"
        : "about"

  return (
    <aside className="sticky top-0 hidden h-screen w-[260px] min-w-[260px] overflow-y-auto border-r border-tg-border bg-tg-sidebar/80 backdrop-blur-xl min-[1020px]:flex min-[1020px]:flex-col">
      {/* Section 1: Site Title + Color Swatch Picker + Theme Button */}
      <section className="mx-4 mb-5 border-b border-tg-border pb-4">
        <div className="mt-4 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 font-mono text-[16px] leading-none font-semibold whitespace-nowrap text-tg-strong transition-opacity hover:opacity-80"
          >
            <RetroFloppyMark className="h-5 w-5" />
            <span>{profile.siteName}</span>
          </Link>

          <div className="flex items-center">
            <ColorSwatchPicker
              accent={accent}
              onChangeAccent={onChangeAccent}
            />

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label="Theme"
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
      </section>

      {/* Section 2: Bio Intro */}
      <section className="mx-4 mb-5 border-b border-tg-border pb-4 text-[15px] leading-relaxed text-tg-text">
        <p className="m-0">
          I’m{" "}
          <Link href="/" className="tg-link-underline">
            {profile.authorShort}
          </Link>
          , <MinimalMarkdown inline content={profile.sidebarBlurb} />
        </p>
      </section>

      {/* Section 3: Main Navigation Links */}
      <section className="mx-4 mb-5 border-b border-tg-border pb-4">
        <nav aria-label="Primary sections" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`relative -mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1 text-left text-[16px] transition-colors ${
                  active
                    ? "font-medium text-tg-strong"
                    : "text-tg-text hover:bg-tg-card hover:text-tg-strong"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tg-sidebar-active"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-lg border border-tg-border bg-tg-card shadow-xs"
                  />
                )}
                {item.icon}
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </section>

      {/* Song of the Day Widget */}
      <SidebarSongWidget song={currentSong} />

      {/* Bottom Pinned Footer inside Sidebar */}
      <div className="mt-auto">
        <section className="mx-4 mb-4">
          <nav
            aria-label="Social and utility links"
            className="-ml-1.5 flex items-center gap-1"
          >
            <a
              href={`mailto:${profile.email}`}
              data-cursor="card"
              data-cursor-label="Email"
              aria-label={`Send email to ${profile.email}`}
              title={`Email ${profile.email}`}
              className="rounded-lg p-1.5 text-tg-muted transition-colors hover:bg-tg-card hover:text-tg-strong"
            >
              <Mail className="h-[18px] w-[18px]" />
            </a>

            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="rounded-lg p-1.5 text-tg-muted transition-colors hover:bg-tg-card hover:text-tg-strong"
            >
              <GitHubGlyph />
            </a>

            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="rounded-lg p-1.5 text-tg-muted transition-colors hover:bg-tg-card hover:text-tg-strong"
            >
              <LinkedInGlyph />
            </a>

            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="card"
                data-cursor-label="Resume"
                aria-label="View CV / Resume"
                title="CV / Resume"
                className="rounded-lg p-1.5 text-tg-muted transition-colors hover:bg-tg-card hover:text-tg-strong"
              >
                <FileText className="h-[18px] w-[18px]" />
              </a>
            )}

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search site"
              title="Search (⌘K)"
              className="ml-auto rounded-lg p-1.5 text-tg-muted transition-colors hover:bg-tg-card hover:text-tg-accent"
            >
              <Search className="h-[17px] w-[17px]" />
            </button>
          </nav>
        </section>
      </div>
    </aside>
  )
})
