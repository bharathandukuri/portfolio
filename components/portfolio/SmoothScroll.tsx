"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"

import { gsap, ScrollTrigger } from "@/lib/gsap"

interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void
  setScrollLocked: (locked: boolean) => void
}

const SmoothScrollContext = React.createContext<SmoothScrollContextValue>({
  scrollTo: () => {},
  setScrollLocked: () => {},
})

export function useSmoothScroll() {
  return React.useContext(SmoothScrollContext)
}

interface SmoothScrollProps {
  children: React.ReactNode
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  const pathname = usePathname()
  const lenisRef = React.useRef<Lenis | null>(null)
  const [isLocked, setIsLocked] = React.useState(false)

  React.useEffect(() => {
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    )

    if (reducedMotionQuery.matches) {
      ScrollTrigger.refresh()
      return undefined
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.15,
    })

    lenisRef.current = lenis

    const onLenisScroll = () => {
      ScrollTrigger.update()
    }
    lenis.on("scroll", onLenisScroll)

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(updateLenis)
    gsap.ticker.lagSmoothing(0)

    let cancelled = false
    document.fonts?.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh()
      }
    })

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        gsap.ticker.remove(updateLenis)
        lenis.off("scroll", onLenisScroll)
        lenis.destroy()
        lenisRef.current = null
      }
    }

    reducedMotionQuery.addEventListener("change", handleMotionChange)

    return () => {
      cancelled = true
      reducedMotionQuery.removeEventListener("change", handleMotionChange)
      gsap.ticker.remove(updateLenis)
      lenis.off("scroll", onLenisScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  React.useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) {
      return
    }
    if (isLocked) {
      lenis.stop()
    } else {
      lenis.start()
    }
  }, [isLocked])

  React.useEffect(() => {
    if (!window.location.hash) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true })
      } else {
        window.scrollTo({ top: 0, behavior: "auto" })
      }
    }
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })
    return () => window.cancelAnimationFrame(raf)
  }, [pathname])

  const scrollTo = React.useCallback(
    (target: string | number | HTMLElement, offset = 0) => {
      const lenis = lenisRef.current
      if (lenis) {
        lenis.scrollTo(target, { offset })
        return
      }

      if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: "auto" })
        return
      }

      const el =
        typeof target === "string" ? document.querySelector(target) : target
      if (el instanceof HTMLElement) {
        const top = el.getBoundingClientRect().top + window.scrollY + offset
        window.scrollTo({ top: Math.max(0, top), behavior: "auto" })
      }
    },
    []
  )

  const value = React.useMemo(
    () => ({
      scrollTo,
      setScrollLocked: setIsLocked,
    }),
    [scrollTo]
  )

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  )
}
