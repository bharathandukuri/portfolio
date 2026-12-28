"use client"

import * as React from "react"
import { ArrowUp, Heart, Mail } from "lucide-react"

import type { PortfolioProfileData } from "@/lib/portfolio-repo"
import { useSmoothScroll } from "./SmoothScroll"
import { GitHubGlyph, LinkedInGlyph } from "./SocialGlyphs"

interface GardenFooterProps {
  profile: PortfolioProfileData
}

export const GardenFooter = React.memo(function GardenFooter({
  profile,
}: GardenFooterProps) {
  const { scrollTo } = useSmoothScroll()

  const handleScrollTop = React.useCallback(() => {
    scrollTo(0)
  }, [scrollTo])

  return (
    <footer className="mt-8 border-t border-tg-border py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[13px] min-[800px]:text-[14px]">
      <section className="mx-auto flex w-full max-w-[1020px] flex-col items-start justify-between gap-4 px-4 py-5 sm:px-10 sm:py-6">
        {/* Footer text + icon links */}
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-4 gap-y-2"
        >
          <a
            href={`mailto:${profile.email}`}
            data-cursor="card"
            data-cursor-label="Email"
            className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap text-tg-muted decoration-2 underline-offset-4 transition-colors hover:text-tg-accent hover:underline"
          >
            <Mail className="h-[15px] w-[15px]" />
            <span>{profile.email}</span>
          </a>

          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap text-tg-muted decoration-2 underline-offset-4 transition-colors hover:text-tg-accent hover:underline"
          >
            <LinkedInGlyph className="h-[15px] w-[15px]" />
            <span>LinkedIn</span>
          </a>

          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap text-tg-muted decoration-2 underline-offset-4 transition-colors hover:text-tg-accent hover:underline"
          >
            <GitHubGlyph className="h-[15px] w-[15px]" />
            <span>GitHub</span>
          </a>

          <button
            type="button"
            onClick={handleScrollTop}
            data-cursor="card"
            data-cursor-label="Top"
            className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap text-tg-muted decoration-2 underline-offset-4 transition-colors hover:text-tg-accent hover:underline"
          >
            <ArrowUp className="h-[15px] w-[15px]" />
            <span>Back to top</span>
          </button>
        </nav>

        {/* Made by */}
        <div className="flex items-center gap-1.5 text-tg-text">
          <span>Made with</span>
          <Heart className="h-3.5 w-3.5 fill-current text-[var(--tg-pink)]" />
          <span>by {profile.fullName}</span>
        </div>
      </section>
    </footer>
  )
})
