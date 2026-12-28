"use client"

import * as React from "react"

export type HeroIllustrationKind = "moonknight" | "crt" | "custom"

export const MoonKnightIllustration = React.memo(
  function MoonKnightIllustration({
    className = "tg-hero-image drop-shadow-sm",
  }: {
    className?: string
  }) {
  return (
    <svg
      viewBox="0 0 240 210"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <filter id="mk-eye-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="mk-crescent-fill" x1="88" y1="24" x2="152" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--tg-strong)" />
          <stop offset="55%" stopColor="var(--tg-card)" />
          <stop offset="100%" stopColor="var(--tg-muted)" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="mk-hood-shadow" cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor="var(--tg-bg)" stopOpacity="0.92" />
          <stop offset="68%" stopColor="var(--tg-bg)" stopOpacity="0.72" />
          <stop offset="100%" stopColor="var(--tg-bg)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft dark/light cowl aura so the eyes & crescent read crisply over any accent halo */}
      <ellipse cx="120" cy="108" rx="92" ry="74" fill="url(#mk-hood-shadow)" />

      {/* Subtle inked sketch hatch marks behind the crescent (inspired by comic sketch) */}
      <g
        stroke="var(--tg-strong)"
        strokeOpacity="0.45"
        strokeWidth="1.25"
        strokeLinecap="round"
      >
        <path d="M98 76 L91 96" />
        <path d="M103 82 L99 102" />
        <path d="M109 86 L107 104" />
        <path d="M115 89 L114 106" />
        <path d="M121 89 L122 105" />
        <path d="M127 87 L130 103" />
        <path d="M133 83 L137 99" />
        <path d="M113 60 L111 72" />
        <path d="M118 56 L118 71" />
        <path d="M123 58 L125 72" />
        <path d="M128 62 L131 73" />
        <path d="M105 64 L106 75" />
      </g>

      {/* Crescent Moon Crest */}
      <path
        d="M139 38 C124 27, 102 32, 95 49 C88 66, 95 86, 112 93 C127 99, 144 93, 151 79 C143 85, 131 86, 121 81 C109 75, 105 60, 112 49 C118 39, 129 36, 139 38 Z"
        fill="url(#mk-crescent-fill)"
        stroke="var(--tg-strong)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Accent rim highlight along inner crescent curve */}
      <path
        d="M135 41 C124 37, 112 43, 108 54 C104 65, 109 77, 120 82 C128 86, 138 85, 145 80"
        stroke="var(--tg-accent)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />

      {/* Sharp lower eye shadow strokes & inked wings */}
      <g
        stroke="var(--tg-strong)"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Left lower shadow hatch */}
        <path d="M40 112 C46 130, 62 142, 82 144 C94 145, 102 140, 108 133" strokeWidth="6.5" strokeOpacity="0.92" />
        <path d="M36 108 C42 128, 56 144, 78 148" strokeWidth="2" strokeOpacity="0.55" />
        <path d="M46 134 C56 146, 70 151, 84 150" strokeWidth="1.5" strokeOpacity="0.4" />
        <path d="M56 149 L76 151" strokeWidth="1.2" strokeOpacity="0.35" />
        <path d="M58 153 L72 154" strokeWidth="1.1" strokeOpacity="0.28" />
        <path d="M104 137 L96 145" strokeWidth="1.4" strokeOpacity="0.45" />
        <path d="M108 135 L103 144" strokeWidth="1.2" strokeOpacity="0.38" />

        {/* Right lower shadow hatch */}
        <path d="M200 112 C194 130, 178 142, 158 144 C146 145, 138 140, 132 133" strokeWidth="6.5" strokeOpacity="0.92" />
        <path d="M204 108 C198 128, 184 144, 162 148" strokeWidth="2" strokeOpacity="0.55" />
        <path d="M194 134 C184 146, 170 151, 156 150" strokeWidth="1.5" strokeOpacity="0.4" />
        <path d="M184 149 L164 151" strokeWidth="1.2" strokeOpacity="0.35" />
        <path d="M182 153 L168 154" strokeWidth="1.1" strokeOpacity="0.28" />
        <path d="M136 137 L144 145" strokeWidth="1.4" strokeOpacity="0.45" />
        <path d="M132 135 L137 144" strokeWidth="1.2" strokeOpacity="0.38" />
      </g>

      {/* Left & Right Glowing Moon Knight Eyes */}
      <g filter="url(#mk-eye-glow)">
        <path
          d="M42 108 L108 127 C99 139, 82 142, 66 135 C53 129, 45 120, 42 108 Z"
          fill="#f8fafc"
          stroke="var(--tg-strong)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M198 108 L132 127 C141 139, 158 142, 174 135 C187 129, 195 120, 198 108 Z"
          fill="#f8fafc"
          stroke="var(--tg-strong)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </g>

      {/* Crisp upper brow crease + subtle comic flecks */}
      <path d="M41 107 L107 126" stroke="var(--tg-strong)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M199 107 L133 126" stroke="var(--tg-strong)" strokeWidth="2.2" strokeLinecap="round" />
      <g fill="var(--tg-accent)" opacity="0.7">
        <circle cx="54" cy="64" r="1.4" />
        <circle cx="186" cy="68" r="1.4" />
        <circle cx="68" cy="162" r="1.2" />
        <circle cx="174" cy="160" r="1.2" />
      </g>
    </svg>
  )
})

export const CozyDeskMascot = React.memo(function CozyDeskMascot({
  className = "tg-hero-image drop-shadow-sm",
}: {
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 240 210"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="40"
        y="28"
        width="160"
        height="120"
        rx="14"
        fill="var(--tg-card)"
        stroke="var(--tg-strong)"
        strokeWidth="2.2"
      />
      <rect
        x="56"
        y="44"
        width="128"
        height="84"
        rx="7"
        fill="var(--tg-bg)"
        stroke="var(--tg-border-hover)"
        strokeWidth="1.7"
      />
      <rect
        x="72"
        y="64"
        width="16"
        height="16"
        rx="4"
        fill="var(--tg-accent)"
      />
      <rect
        x="152"
        y="64"
        width="16"
        height="16"
        rx="4"
        fill="var(--tg-accent)"
      />
      <path
        d="M104 94 Q120 108 136 94"
        stroke="var(--tg-strong)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <rect
        x="64"
        y="135"
        width="44"
        height="4"
        rx="2"
        fill="var(--tg-border-hover)"
      />
      <circle cx="176" cy="137" r="3" fill="var(--tg-accent)" />
      <path
        d="M96 148 L144 148 L152 168 L88 168 Z"
        fill="var(--tg-card-alt)"
        stroke="var(--tg-strong)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="50"
        y="174"
        width="140"
        height="14"
        rx="6"
        fill="var(--tg-card)"
        stroke="var(--tg-strong)"
        strokeWidth="2"
      />
    </svg>
  )
})

interface HeroIllustrationProps {
  kind: HeroIllustrationKind
  customUrl?: string
  className?: string
}

export const HeroIllustration = React.memo(function HeroIllustration({
  kind,
  customUrl,
  className = "tg-hero-image drop-shadow-sm",
}: HeroIllustrationProps) {
  if (kind === "custom" && customUrl?.trim()) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={customUrl}
        alt="Hero illustration"
        className={`${className} aspect-square rounded-2xl object-contain`}
      />
    )
  }

  if (kind === "crt") {
    return <CozyDeskMascot className={className} />
  }

  return <MoonKnightIllustration className={className} />
})
