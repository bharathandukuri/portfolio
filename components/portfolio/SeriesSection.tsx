"use client"

import * as React from "react"
import { BookMarked, Cpu, Database, Sparkles } from "lucide-react"
import { useReducedMotion } from "motion/react"

import {
  LATEST_POSTS,
  SERIES_LIST,
  type GardenArticle,
  type GardenSeries,
} from "@/data/garden"
import { gsap, useGSAP } from "@/lib/gsap"
import { RetroFloppyMark } from "./GardenSidebar"

interface SeriesSectionProps {
  onSelectArticle: (article: GardenArticle) => void
}

function SeriesGlyph({ kind }: { kind: GardenSeries["kind"] }) {
  const iconClass = "h-[22px] w-[22px] text-tg-accent shrink-0"
  switch (kind) {
    case "systems":
      return <Cpu className={iconClass} />
    case "motion":
      return <Sparkles className={iconClass} />
    case "database":
      return <Database className={iconClass} />
    case "design":
      return <RetroFloppyMark className="h-[22px] w-[22px] shrink-0" />
    default:
      return <BookMarked className={iconClass} />
  }
}

export function SeriesSection({ onSelectArticle }: SeriesSectionProps) {
  const prefersReducedMotion = useReducedMotion()
  const sectionRef = React.useRef<HTMLElement | null>(null)

  const openSeriesPost = (postSlug: string) => {
    const found = LATEST_POSTS.find((p) => p.slug === postSlug)
    if (found) {
      onSelectArticle(found)
    }
  }

  useGSAP(
    () => {
      if (prefersReducedMotion) {
        return
      }

      gsap.from(".tg-series-row", {
        y: 16,
        opacity: 0,
        duration: 0.55,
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
      id="series"
      ref={sectionRef}
      className="mb-6 scroll-mt-8 border-b border-tg-border pb-6"
    >
      <header className="mb-5">
        <h2 className="m-0 font-heading text-[1.6rem] font-bold tracking-tight text-tg-strong min-[600px]:text-[1.9rem]">
          Series
        </h2>
        <p className="mt-2 max-w-[65ch] text-[1.05rem] text-tg-muted">
          Some things I wrote span years or dozens of parts.
        </p>
      </header>

      <div className="flex flex-col gap-1">
        {SERIES_LIST.map((series) => (
          <button
            key={series.slug}
            type="button"
            onClick={() => openSeriesPost(series.postSlug)}
            data-cursor="card"
            data-cursor-label="Series"
            className="tg-series-row tg-post-detailed text-left"
          >
            <div className="flex w-[32px] min-w-[32px] items-start justify-center pt-0.5">
              <SeriesGlyph kind={series.kind} />
            </div>

            <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
              <div className="text-[1.1rem] leading-[1.15] font-semibold text-tg-strong">
                <span className="tg-post-title-text">{series.title}</span>
              </div>

              <p className="m-0 text-[0.95rem] leading-[1.5] font-normal text-tg-muted">
                {series.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
