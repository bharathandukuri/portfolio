"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

import { gsap } from "@/lib/gsap"

interface MagneticButtonProps {
  children: React.ReactNode
  className?: string
  strength?: number
}

export function MagneticButton({
  children,
  className,
  strength = 6,
}: MagneticButtonProps) {
  const prefersReducedMotion = useReducedMotion()
  const ref = React.useRef<HTMLDivElement | null>(null)
  const quickXRef = React.useRef<gsap.QuickToFunc | null>(null)
  const quickYRef = React.useRef<gsap.QuickToFunc | null>(null)

  React.useEffect(() => {
    const node = ref.current
    if (!node || prefersReducedMotion) {
      return undefined
    }

    quickXRef.current = gsap.quickTo(node, "x", {
      duration: 0.35,
      ease: "power3.out",
    })
    quickYRef.current = gsap.quickTo(node, "y", {
      duration: 0.35,
      ease: "power3.out",
    })

    return () => {
      gsap.set(node, { clearProps: "x,y" })
      quickXRef.current = null
      quickYRef.current = null
    }
  }, [prefersReducedMotion])

  const handlePointerMove = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || event.pointerType !== "mouse") {
        return
      }
      const node = ref.current
      if (!node || !quickXRef.current || !quickYRef.current) {
        return
      }

      const rect = node.getBoundingClientRect()
      const dx =
        ((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) *
        strength
      const dy =
        ((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) *
        strength

      quickXRef.current(Math.max(-strength, Math.min(strength, dx)))
      quickYRef.current(Math.max(-strength, Math.min(strength, dy)))
    },
    [prefersReducedMotion, strength]
  )

  const handlePointerLeave = React.useCallback(() => {
    const node = ref.current
    if (!node || prefersReducedMotion) {
      return
    }
    gsap.to(node, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: "elastic.out(1, 0.48)",
      overwrite: "auto",
    })
  }, [prefersReducedMotion])

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className ? `inline-block ${className}` : "inline-block"}
    >
      {children}
    </div>
  )
}
