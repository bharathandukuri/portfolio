"use client"

import * as React from "react"

import type { AccentColorId } from "@/data/garden"

const ACCENT_STORAGE_KEY = "garden-accent-color"
const VALID_ACCENTS: AccentColorId[] = [
  "yellow",
  "green",
  "pink",
  "lavender",
  "blue",
]
const accentListeners = new Set<() => void>()

function subscribeAccent(listener: () => void) {
  accentListeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === ACCENT_STORAGE_KEY) {
      const next = VALID_ACCENTS.includes(event.newValue as AccentColorId)
        ? (event.newValue as AccentColorId)
        : "yellow"
      document.documentElement.setAttribute("data-accent", next)
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    accentListeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

function getAccentSnapshot(): AccentColorId {
  const stored = window.localStorage.getItem(ACCENT_STORAGE_KEY)
  return VALID_ACCENTS.includes(stored as AccentColorId)
    ? (stored as AccentColorId)
    : "yellow"
}

function getAccentServerSnapshot(): AccentColorId {
  return "yellow"
}

export function updateAccentPreference(next: AccentColorId) {
  window.localStorage.setItem(ACCENT_STORAGE_KEY, next)
  document.documentElement.setAttribute("data-accent", next)
  accentListeners.forEach((listener) => listener())
}

export function useGardenAccent() {
  const accent = React.useSyncExternalStore(
    subscribeAccent,
    getAccentSnapshot,
    getAccentServerSnapshot
  )

  React.useEffect(() => {
    document.documentElement.setAttribute("data-accent", accent)
  }, [accent])

  return [accent, updateAccentPreference] as const
}
