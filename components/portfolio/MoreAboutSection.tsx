"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

import { MarkdownPreview } from "@/components/markdown-preview"
import { gsap, useGSAP } from "@/lib/gsap"

interface MoreAboutSectionProps {
  content: string
}

export const MoreAboutSection = React.memo(function MoreAboutSection({
  content,
}: MoreAboutSectionProps) {
  const prefersReducedMotion = useReducedMotion()
  const sectionRef = React.useRef<HTMLElement | null>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion || !sectionRef.current) {
        return
      }
      gsap.from(sectionRef.current, {
        y: 18,
        opacity: 0,
        duration: 0.55,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 88%",
          once: true,
        },
      })
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  )

  if (!content.trim()) {
    return null
  }

  return (
    <section
      id="more-about"
      ref={sectionRef}
      className="mt-16 scroll-mt-8 border-t border-tg-border pt-12 pb-10 min-[800px]:mt-20 min-[800px]:pt-14 min-[800px]:pb-14"
    >
      <header className="mb-8 min-[800px]:mb-10">
        <h2 className="m-0 font-heading text-[1.6rem] font-bold tracking-tight text-tg-strong min-[600px]:text-[1.9rem]">
          More About Me
        </h2>
        <p className="mt-2.5 max-w-[70ch] text-[1.02rem] text-tg-muted">
          My journey, interests, and what keeps me curious.
        </p>
      </header>

      <MarkdownPreview
        content={content}
        font="sans"
        className="h-auto overflow-visible"
        typesetClassName="typeset-docs max-w-none [--typeset-flow:1.35em] [--typeset-leading:1.82] [&_h2]:mt-12 [&_h2]:mb-4 [&_h2]:pb-3 [&_h2:first-child]:mt-0 [&_h3]:mt-9 [&_h3]:mb-3 [&_ul]:space-y-2.5 [&_ol]:space-y-2.5"
        proseClassName="p-0 sm:p-0"
        contentClassName="mx-0"
        showCodeLineNumbers
      />
    </section>
  )
})
