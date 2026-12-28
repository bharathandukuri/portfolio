"use client"

import * as React from "react"
import { Code2 } from "lucide-react"

import {
  getDeviconUrl,
  shouldInvertInDark,
  type SkillItem,
} from "@/lib/devicons"
import { cn } from "@/lib/utils"

interface SkillBadgeIconProps {
  skill: SkillItem
  size?: "sm" | "md" | "lg"
  className?: string
}

export function SkillBadgeIcon({
  skill,
  size = "md",
  className,
}: SkillBadgeIconProps) {
  const [failedUrl, setFailedUrl] = React.useState<string | null>(null)
  const src = getDeviconUrl(skill.icon)
  const invert = shouldInvertInDark(skill.icon)

  const dims =
    size === "sm"
      ? "h-5 w-5"
      : size === "lg"
        ? "h-8 w-8"
        : "h-7 w-7"

  if (!src || failedUrl === src) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex items-center justify-center rounded text-tg-accent",
          dims,
          className
        )}
      >
        <Code2 className="h-[70%] w-[70%]" />
      </span>
    )
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={skill.name}
      loading="lazy"
      decoding="async"
      onError={() => setFailedUrl(src)}
      className={cn(
        "shrink-0 object-contain transition-transform duration-150",
        dims,
        invert && "dark:invert dark:brightness-95",
        className
      )}
    />
  )
}
