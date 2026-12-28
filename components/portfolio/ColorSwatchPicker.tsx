"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import { ACCENT_SWATCHES, type AccentColorId } from "@/data/garden"
import { useMounted } from "@/hooks/use-mounted"

interface ColorSwatchPickerProps {
  accent: AccentColorId
  onChangeAccent: (next: AccentColorId) => void
}

export function ColorSwatchPicker({
  accent,
  onChangeAccent,
}: ColorSwatchPickerProps) {
  const { resolvedTheme } = useTheme()
  const mounted = useMounted()
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    if (!open) {
      return undefined
    }
    const onPointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    window.addEventListener("pointerdown", onPointerDown)
    return () => window.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  const isDark = mounted ? resolvedTheme === "dark" : true
  const activeSwatch =
    ACCENT_SWATCHES.find((s) => s.id === accent) ?? ACCENT_SWATCHES[0]
  const currentHex = isDark ? activeSwatch.darkHex : activeSwatch.lightHex

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Choose accent color"
        aria-expanded={open}
        title="Color"
        className={`inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent transition-colors hover:bg-tg-card hover:text-tg-strong ${
          open ? "bg-tg-accent/15 border-tg-accent/40" : ""
        }`}
      >
        <span
          className="block h-4 w-4 rounded-full transition-colors"
          style={{ backgroundColor: currentHex }}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Accent color options"
          className="absolute left-1/2 top-[44px] z-50 flex -translate-x-1/2 flex-col rounded-lg border border-tg-border bg-tg-sidebar py-2 shadow-[var(--tg-elevated-shadow)]"
        >
          {ACCENT_SWATCHES.map((swatch) => {
            const selected = swatch.id === accent
            const hex = isDark ? swatch.darkHex : swatch.lightHex
            return (
              <button
                key={swatch.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                aria-label={swatch.label}
                title={swatch.label}
                onClick={() => {
                  onChangeAccent(swatch.id)
                  setOpen(false)
                }}
                className={`px-4 py-2 transition-colors hover:bg-[var(--tg-nav-hover)] ${
                  selected ? "bg-[var(--tg-nav-hover)]" : ""
                }`}
              >
                <span
                  className={`block h-4 w-4 rounded-full transition-transform hover:scale-110 ${
                    selected
                      ? "ring-2 ring-tg-strong ring-offset-2 ring-offset-tg-sidebar"
                      : ""
                  }`}
                  style={{ backgroundColor: hex }}
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
