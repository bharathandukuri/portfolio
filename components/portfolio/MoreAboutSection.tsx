"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

import { MarkdownPreview } from "@/components/markdown-preview"
import { gsap, useGSAP } from "@/lib/gsap"

interface MoreAboutSectionProps {
  content: string
}

export function MoreAboutSection({ content }: MoreAboutSectionProps) {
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
      className="mt-12 scroll-mt-8 border-t border-tg-border pt-10 pb-4"
    >
      <header className="mb-5">
        <h2 className="m-0 font-heading text-[1.6rem] font-bold tracking-tight text-tg-strong min-[600px]:text-[1.9rem]">
          More About Me
        </h2>
        <p className="mt-2 max-w-[65ch] text-[1.02rem] text-tg-muted">
          My journey, interests, and what keeps me curious.
        </p>
      </header>

      <div className="tg-card overflow-hidden">
        <MarkdownPreview
          content={content}
          font="sans"
          typesetClassName="typeset-docs max-w-[48em]"
          showCodeLineNumbers
        />
      </div>
    </section>
  )
}
