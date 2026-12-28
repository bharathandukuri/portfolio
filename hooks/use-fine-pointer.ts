"use client"

import * as React from "react"

const FINE_POINTER_QUERY = "(pointer: fine) and (hover: hover)"

function subscribe(callback: () => void) {
  const mediaQuery = window.matchMedia(FINE_POINTER_QUERY)
  mediaQuery.addEventListener("change", callback)
  return () => mediaQuery.removeEventListener("change", callback)
}

function getSnapshot() {
  return window.matchMedia(FINE_POINTER_QUERY).matches
}

function getServerSnapshot() {
  return false
}

export function useFinePointer() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

