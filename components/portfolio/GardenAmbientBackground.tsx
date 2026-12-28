"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

import { gsap, useGSAP } from "@/lib/gsap"

export const GardenAmbientBackground = React.memo(
  function GardenAmbientBackground() {
  const prefersReducedMotion = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const pointerOrbRef = React.useRef<HTMLDivElement | null>(null)
  const topWashRef = React.useRef<HTMLDivElement | null>(null)
  const bottomWashRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    const orb = pointerOrbRef.current
    if (!orb || prefersReducedMotion) {
      return undefined
    }

    const qx = gsap.quickTo(orb, "x", { duration: 1.05, ease: "power3.out" })
    const qy = gsap.quickTo(orb, "y", { duration: 1.05, ease: "power3.out" })

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        return
      }
      qx(event.clientX)
      qy(event.clientY)
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [prefersReducedMotion])

  useGSAP(
    () => {
      if (prefersReducedMotion) {
        return
      }

      if (topWashRef.current) {
        gsap.to(topWashRef.current, {
          y: 120,
          x: -56,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.25,
          },
        })
      }

      if (bottomWashRef.current) {
        gsap.to(bottomWashRef.current, {
          y: -90,
          x: 48,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.35,
          },
        })
      }
    },
    { scope: rootRef, dependencies: [prefersReducedMotion] }
  )

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Architectural 48px hairline grid softly vignetted across the studio canvas */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, color-mix(in srgb, var(--tg-text) 5%, transparent) 1px, transparent 1px),
            linear-gradient(to bottom, color-mix(in srgb, var(--tg-text) 5%, transparent) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 84% 76% at 62% 36%, black 22%, transparent 94%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 84% 76% at 62% 36%, black 22%, transparent 94%)",
        }}
      />

      {/* Top studio accent atmosphere wash */}
      <div
        ref={topWashRef}
        className="absolute -top-44 right-[10%] h-[500px] w-[580px] rounded-full blur-[150px]"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--tg-accent) 12%, transparent) 0%, transparent 72%)",
        }}
      />

      {/* Counter-balanced lower ambient wash */}
      <div
        ref={bottomWashRef}
        className="absolute -bottom-52 left-[20%] h-[420px] w-[480px] rounded-full blur-[155px]"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--tg-accent) 8%, transparent) 0%, transparent 72%)",
        }}
      />

      {/* Soft cursor-tracked studio spotlight */}
      <div
        ref={pointerOrbRef}
        className="fixed left-0 top-0 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[125px]"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--tg-accent) 9%, transparent) 0%, transparent 72%)",
        }}
      />

      {/* Fine studio paper grain */}
      <div className="tg-grain absolute inset-0 opacity-[0.022] mix-blend-overlay dark:opacity-[0.03]" />
    </div>
  )
})
