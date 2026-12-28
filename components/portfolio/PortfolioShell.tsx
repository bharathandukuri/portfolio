"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { MotionConfig } from "motion/react"

import { useGardenAccent } from "@/hooks/use-garden-accent"
import type {
  PortfolioProfileData,
  SearchArticleItem,
  SearchProjectItem,
} from "@/lib/portfolio-repo"
import type { DailySong } from "@/lib/songs-repo"
import { Toaster } from "@/components/ui/sonner"
import { CommandSearchModal } from "./CommandSearchModal"
import { GardenAmbientBackground } from "./GardenAmbientBackground"
import { GardenCursor } from "./GardenCursor"
import { GardenFooter } from "./GardenFooter"
import { GardenSidebar } from "./GardenSidebar"
import { MobileTopBar } from "./MobileTopBar"
import { SmoothScroll } from "./SmoothScroll"

interface PortfolioShellProps {
  profile: PortfolioProfileData
  currentSong: DailySong | null
  projects: SearchProjectItem[]
  articles: SearchArticleItem[]
  children: React.ReactNode
}

function PortfolioFrame({
  profile,
  currentSong,
  projects,
  articles,
  children,
}: PortfolioShellProps) {
  const pathname = usePathname()
  const [accent, setAccent] = useGardenAccent()
  const [searchOpen, setSearchOpen] = React.useState(false)
  const isStandalone =
    pathname.startsWith("/admin") || pathname.startsWith("/share-song")

  const handleOpenSearch = React.useCallback(() => setSearchOpen(true), [])
  const handleCloseSearch = React.useCallback(() => setSearchOpen(false), [])

  const resumeUrl = React.useMemo(
    () =>
      profile.resume
        ? profile.resume.sourceType === "url" && profile.resume.externalUrl
          ? profile.resume.externalUrl
          : `/api/resume?v=${encodeURIComponent(profile.resume.updatedAt)}`
        : null,
    [profile.resume]
  )

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <div className="relative min-h-screen text-tg-text">
      <GardenAmbientBackground />
      <GardenCursor />

      {isStandalone ? (
        <div className="relative z-10 min-h-screen">{children}</div>
      ) : (
        <div className="relative z-10 min-[1020px]:grid min-[1020px]:grid-cols-[260px_1fr]">
          <GardenSidebar
            profile={profile}
            currentSong={currentSong}
            accent={accent}
            onChangeAccent={setAccent}
            onOpenSearch={handleOpenSearch}
          />

          <div className="flex min-h-screen min-w-0 flex-col">
            <MobileTopBar
              profile={profile}
              accent={accent}
              onChangeAccent={setAccent}
              onOpenSearch={handleOpenSearch}
            />

            <main className="mx-auto w-full max-w-[1020px] flex-1 px-4 py-5 sm:px-10 sm:py-8">
              {children}
            </main>

            <GardenFooter profile={profile} />
          </div>
        </div>
      )}

      <CommandSearchModal
        isOpen={searchOpen}
        onClose={handleCloseSearch}
        projects={projects}
        articles={articles}
        resumeUrl={resumeUrl}
      />
      <Toaster />
    </div>
  )
}

export function PortfolioShell(props: PortfolioShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <PortfolioFrame {...props} />
      </SmoothScroll>
    </MotionConfig>
  )
}
