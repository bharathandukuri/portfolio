"use client"

import * as React from "react"
import { Cpu, Database, Layers, Palette, Sparkles } from "lucide-react"
import { useReducedMotion } from "motion/react"

import { LATEST_POSTS, type GardenArticle } from "@/data/garden"
import { gsap, useGSAP } from "@/lib/gsap"

interface ArticlesSectionProps {
  onSelectArticle: (article: GardenArticle) => void
  onOpenAllSearch: () => void
}

function TopicThumbnail({ topic }: { topic: string }) {
  const iconClass = "h-[22px] w-[22px] text-tg-accent shrink-0"
  switch (topic) {
    case "Systems":
      return <Cpu className={iconClass} />
    case "Motion":
      return <Sparkles className={iconClass} />
    case "Databases":
      return <Database className={iconClass} />
    case "Design":
      return <Palette className={iconClass} />
    default:
      return <Layers className={iconClass} />
  }
}

export function ArticlesSection({
  onSelectArticle,
  onOpenAllSearch,
}: ArticlesSectionProps) {
  const prefersReducedMotion = useReducedMotion()
  const sectionRef = React.useRef<HTMLElement | null>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion) {
        return
      }

      gsap.from(".tg-post-row", {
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
      id="writing"
      ref={sectionRef}
      className="mb-6 scroll-mt-8 border-b border-tg-border pb-6"
    >
      <header className="mb-5">
        <div className="flex items-center gap-4">
          <h2 className="m-0 font-heading text-[1.6rem] font-bold tracking-tight text-tg-strong min-[600px]:text-[1.9rem]">
            Latest
          </h2>

          <button
            type="button"
            onClick={onOpenAllSearch}
            className="tg-button tg-button-secondary tg-button-small"
          >
            All Posts
          </button>
        </div>
      </header>

      <div className="flex flex-col gap-1">
        {LATEST_POSTS.map((post) => (
          <button
            key={post.slug}
            type="button"
            onClick={() => onSelectArticle(post)}
            data-cursor="card"
            data-cursor-label="Read"
            className="tg-post-row tg-post-detailed text-left"
          >
            <div className="flex w-[32px] min-w-[32px] items-start justify-center pt-0.5">
              <TopicThumbnail topic={post.topic} />
            </div>

            <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
              <div className="flex flex-wrap items-center gap-3 text-[1.1rem] leading-[1.15] font-semibold text-tg-strong">
                <span className="tg-post-title-text">{post.title}</span>
                {post.isNew && (
                  <span className="tg-button tg-button-xsmall pointer-events-none">
                    ✨ New
                  </span>
                )}
              </div>

              <time className="font-mono text-[0.85rem] text-tg-muted tabular-nums">
                {post.date}
              </time>

              <p className="m-0 text-[0.95rem] leading-[1.5] font-normal text-tg-muted">
                {post.summary}
              </p>
            </div>

            <div className="hidden max-w-[240px] shrink-0 flex-wrap justify-end gap-1.5 min-[800px]:flex">
              {post.tags.map((tag) => (
                <span key={tag} className="tg-tag">
                  {tag}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
