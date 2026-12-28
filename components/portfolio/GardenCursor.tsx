"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { useReducedMotion } from "motion/react"

import { useFinePointer } from "@/hooks/use-fine-pointer"
import { gsap } from "@/lib/gsap"

type CursorMode = "default" | "link" | "card"

export function GardenCursor() {
  const pathname = usePathname()
  const isFinePointer = useFinePointer()
  const prefersReducedMotion = useReducedMotion()
  const isAdmin = pathname.startsWith("/admin")
  const enabled = isFinePointer && !prefersReducedMotion && !isAdmin

  const dotRef = React.useRef<HTMLDivElement | null>(null)
  const ringRef = React.useRef<HTMLDivElement | null>(null)
  const labelRef = React.useRef<HTMLSpanElement | null>(null)

  const [mode, setMode] = React.useState<CursorMode>("default")
  const [label, setLabel] = React.useState("")
  const [visible, setVisible] = React.useState(false)
  const [pressed, setPressed] = React.useState(false)

  React.useEffect(() => {
    const root = document.documentElement
    if (!enabled) {
      root.classList.remove("tg-custom-cursor")
      return undefined
    }

    root.classList.add("tg-custom-cursor")
    const dot = dotRef.current
    const ring = ringRef.current
    const badge = labelRef.current

    if (!dot || !ring || !badge) {
      return () => root.classList.remove("tg-custom-cursor")
    }

    const dx = gsap.quickTo(dot, "x", { duration: 0.09, ease: "power3.out" })
    const dy = gsap.quickTo(dot, "y", { duration: 0.09, ease: "power3.out" })
    const rx = gsap.quickTo(ring, "x", { duration: 0.34, ease: "power3.out" })
    const ry = gsap.quickTo(ring, "y", { duration: 0.34, ease: "power3.out" })
    const bx = gsap.quickTo(badge, "x", { duration: 0.25, ease: "power3.out" })
    const by = gsap.quickTo(badge, "y", { duration: 0.25, ease: "power3.out" })

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        return
      }
      const target = event.target as HTMLElement | null
      if (
        target?.closest(
          "input, textarea, select, option, [role='textbox'], [role='combobox'], [contenteditable='true'], .cm-editor, .cm-scroller, [data-slot='markdown-editor'], [data-slot='resizable-handle'], [data-native-cursor]"
        )
      ) {
        setVisible(false)
        return
      }

      setVisible(true)
      dx(event.clientX)
      dy(event.clientY)
      rx(event.clientX)
      ry(event.clientY)
      bx(event.clientX)
      by(event.clientY)

      const host = target?.closest("[data-cursor]") as HTMLElement | null
      if (host) {
        const nextMode =
          (host.getAttribute("data-cursor") as CursorMode) || "card"
        const nextLabel = host.getAttribute("data-cursor-label") ?? ""
        setMode(nextMode)
        setLabel(nextLabel)
      } else if (target?.closest("a, button, [role='button']")) {
        setMode("link")
        setLabel("")
      } else {
        setMode("default")
        setLabel("")
      }
    }

    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)
    const onLeave = () => setVisible(false)

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    document.addEventListener("mouseleave", onLeave)

    return () => {
      root.classList.remove("tg-custom-cursor")
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      document.removeEventListener("mouseleave", onLeave)
    }
  }, [enabled])

  if (!enabled) {
    return null
  }

  const showPill = visible && mode === "card" && Boolean(label)
  const size = showPill ? 60 : mode === "link" ? 34 : 22

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[999] overflow-hidden"
    >
      <div
        ref={ringRef}
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[width,height,background-color,border-color,opacity] duration-200 ease-out"
        style={{
          width: pressed ? size * 0.85 : size,
          height: pressed ? size * 0.85 : size,
          opacity: visible ? 1 : 0,
          border: showPill
            ? "1px solid transparent"
            : mode === "link"
              ? "1.5px solid var(--tg-accent)"
              : "1px solid color-mix(in srgb, var(--tg-muted) 45%, transparent)",
          backgroundColor: showPill
            ? "var(--tg-accent)"
            : mode === "link"
              ? "color-mix(in srgb, var(--tg-accent) 12%, transparent)"
              : "transparent",
        }}
      />

      <span
        ref={labelRef}
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 text-[10px] font-semibold tracking-wide text-tg-accent-text transition-opacity duration-150"
        style={{ opacity: showPill ? 1 : 0 }}
      >
        {label}
      </span>

      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-tg-accent transition-opacity duration-150"
        style={{
          opacity: visible && !showPill ? 1 : 0,
          transform: `translate(-50%, -50%) scale(${pressed ? 0.65 : 1})`,
        }}
      />
    </div>
  )
}
