"use client"

import * as React from "react"

export function PwaRegister() {
  React.useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      process.env.NODE_ENV !== "production"
    ) {
      return
    }
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Ignore registration failures in restricted environments
    })
  }, [])

  return null
}
