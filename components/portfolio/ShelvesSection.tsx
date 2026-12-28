"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

import { GUIDES_SHELVES, LATEST_POSTS, type GardenArticle } from "@/data/garden"
import { gsap, useGSAP } from "@/lib/gsap"

interface ShelvesSectionProps {
  onSelectArticle: (article: GardenArticle) => void
  onOpenAllSearch?: () => void
}

export function ShelvesSection({
  onSelectArticle,
  onOpenAllSearch,
}: ShelvesSectionProps) {
  const prefersReducedMotion = useReducedMotion()
  const sectionRef = React.useRef<HTMLElement | null>(null)

  const handleOpenShelf = (postSlug: string) => {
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

      gsap.from(".tg-shelf-card", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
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
      id="guides"
      ref={sectionRef}
      className="mb-6 scroll-mt-8 border-b border-tg-border pb-6"
    >
      <header className="mb-5">
        <div className="flex items-center gap-4">
          <h2 className="m-0 font-heading text-[1.6rem] font-bold tracking-tight text-tg-strong min-[600px]:text-[1.9rem]">
            Shelves
          </h2>

          {onOpenAllSearch && (
            <button
              type="button"
              onClick={onOpenAllSearch}
              className="tg-button tg-button-secondary tg-button-small"
            >
              All Shelves
            </button>
          )}
        </div>

        <p className="mt-2 max-w-[65ch] text-[1.05rem] text-tg-muted">
          Hand-picked paths through everything I’ve written.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-2 min-[800px]:grid-cols-2 min-[800px]:gap-4">
        {GUIDES_SHELVES.map((shelf) => (
          <button
            key={shelf.id}
            type="button"
            onClick={() => handleOpenShelf(shelf.postSlug)}
            data-cursor="card"
            data-cursor-label="Open"
            className="tg-shelf-card tg-card tg-card-highlight group flex flex-col items-stretch gap-1.5 p-3 text-left min-[1020px]:p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-heading text-[1rem] leading-[1.3] font-semibold text-tg-strong transition-colors group-hover:text-tg-accent min-[1020px]:text-[1.1rem]">
                {shelf.title}
              </span>

              <span className="tg-chip">
                <span className="tg-chip-highlight">{shelf.count}</span>
              </span>
            </div>

            <p className="m-0 text-[0.95rem] leading-[1.5] font-normal text-tg-muted min-[1020px]:text-[1rem]">
              {shelf.description}
            </p>
          </button>
        ))}
      </div>
    </section>
  )
}
