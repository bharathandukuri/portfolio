"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Moon, Search, Sun, X } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { useTheme } from "next-themes"

import type { AccentColorId } from "@/data/garden"
import type { PortfolioProfileData } from "@/lib/portfolio-repo"
import { useMounted } from "@/hooks/use-mounted"
import { gsap } from "@/lib/gsap"
import { ColorSwatchPicker } from "./ColorSwatchPicker"
import {
  RetroFloppyMark,
  type GardenSectionId,
} from "./GardenSidebar"

interface MobileTopBarProps {
  profile: PortfolioProfileData
  accent: AccentColorId
  onChangeAccent: (accent: AccentColorId) => void
  onOpenSearch: () => void
}

export const MobileTopBar = React.memo(function MobileTopBar({
  profile,
  accent,
  onChangeAccent,
  onOpenSearch,
}: MobileTopBarProps) {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  const isDark = mounted ? resolvedTheme === "dark" : true
  const prefersReducedMotion = useReducedMotion()
  const [menuOpen, setMenuOpen] = React.useState(false)
  const mobileBarRef = React.useRef<HTMLDivElement | null>(null)
  const desktopBarRef = React.useRef<HTMLDivElement | null>(null)

  const handleToggleTheme = React.useCallback(() => {
    setTheme(isDark ? "light" : "dark")
  }, [isDark, setTheme])

  const handleToggleMenu = React.useCallback(() => {
    setMenuOpen((prev) => !prev)
  }, [])

  const handleCloseMenu = React.useCallback(() => {
    setMenuOpen(false)
  }, [])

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

  React.useEffect(() => {
    const bars = [mobileBarRef.current, desktopBarRef.current].filter(
      (el): el is HTMLDivElement => Boolean(el)
    )
    if (bars.length === 0 || prefersReducedMotion) {
      return undefined
    }
    const tween = gsap.to(bars, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.2,
      },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [prefersReducedMotion, pathname])

  const links: Array<{ id: GardenSectionId; href: string; label: string }> = [
    { id: "about", href: "/", label: "About" },
    { id: "projects", href: "/projects", label: "Projects" },
    { id: "songs", href: "/songs", label: "Song of the Day" },
  ]

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-tg-border bg-[var(--tg-nav-glass)] pt-[env(safe-area-inset-top)] backdrop-blur-lg min-[1020px]:hidden">
        <div className="flex h-[56px] items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-mono text-sm font-semibold text-tg-strong"
          >
            <RetroFloppyMark className="h-[18px] w-[18px]" />
            <span>{profile.siteName}</span>
          </Link>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search site"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-tg-muted hover:bg-tg-card hover:text-tg-strong"
            >
              <Search className="h-4 w-4" />
            </button>

            <ColorSwatchPicker
              accent={accent}
              onChangeAccent={onChangeAccent}
            />

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-tg-muted hover:bg-tg-card hover:text-tg-strong"
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleMenu}
              aria-label="Toggle menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-tg-muted hover:bg-tg-card hover:text-tg-strong"
            >
              {menuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Mobile section menu"
            className="flex items-center gap-1 overflow-x-auto border-t border-tg-border px-4 py-2"
          >
            {links.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={handleCloseMenu}
                className={`rounded-md px-3 py-1.5 text-sm whitespace-nowrap ${
                  activeSection === item.id
                    ? "bg-tg-card font-semibold text-tg-accent"
                    : "text-tg-muted"
                }`}
              >
                {item.label}
              </Link>
            ))}
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
                onClick={handleCloseMenu}
                className="rounded-md px-3 py-1.5 text-sm whitespace-nowrap text-tg-muted"
              >
                Resume
              </a>
            )}
          </nav>
        )}

        <div
          ref={mobileBarRef}
          aria-hidden="true"
          className="h-[2px] w-full origin-left scale-x-0 bg-tg-accent"
        />
      </header>

      {/* Subtle Desktop Top Progress Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 hidden h-[2px] min-[1020px]:block"
      >
        <div
          ref={desktopBarRef}
          className="h-full w-full origin-left scale-x-0 bg-tg-accent"
        />
      </div>
    </>
  )
})
