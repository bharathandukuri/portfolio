"use client"

import * as React from "react"
import { FileText, Mail } from "lucide-react"
import { useReducedMotion } from "motion/react"

import type { PortfolioProfileData } from "@/lib/portfolio-repo"
import { gsap, useGSAP } from "@/lib/gsap"
import { MinimalMarkdown } from "@/components/minimal-markdown"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { HeroIllustration } from "./HeroIllustration"
import { MagneticButton } from "./MagneticButton"
import { SkillBadgeIcon } from "./SkillBadgeIcon"
import { LinkedInGlyph } from "./SocialGlyphs"

interface GardenHeroProps {
  profile: PortfolioProfileData
}

export const GardenHero = React.memo(function GardenHero({
  profile,
}: GardenHeroProps) {
  const prefersReducedMotion = useReducedMotion()
  const heroRef = React.useRef<HTMLElement | null>(null)
  const mascotRef = React.useRef<HTMLDivElement | null>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion) {
        return
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } })

      tl.from(".tg-hero-item", {
        y: 16,
        opacity: 0,
        duration: 0.6,
        stagger: 0.07,
        clearProps: "transform",
      }).from(
        ".tg-hero-mascot",
        {
          y: 20,
          scale: 0.96,
          opacity: 0,
          duration: 0.7,
          clearProps: "transform",
        },
        "-=0.42"
      )

      if (mascotRef.current) {
        gsap.to(mascotRef.current, {
          y: -14,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.85,
          },
        })
      }
    },
    { scope: heroRef, dependencies: [prefersReducedMotion] }
  )

  const hasExperience = profile.experienceTimeline.length > 0
  const nonEmptySkillGroups = React.useMemo(
    () => profile.skillGroups.filter((group) => group.items.length > 0),
    [profile.skillGroups]
  )
  const resumeUrl = React.useMemo(
    () =>
      profile.resume
        ? profile.resume.sourceType === "url" && profile.resume.externalUrl
          ? profile.resume.externalUrl
          : `/api/resume?v=${encodeURIComponent(profile.resume.updatedAt)}`
        : null,
    [profile.resume]
  )

  return (
    <header
      id="about"
      ref={heroRef}
      className="tg-hero-index mb-10 border-b border-tg-border pt-2 pb-8 min-[800px]:mt-6 min-[800px]:mb-12 min-[800px]:pb-8"
    >
      <div className="tg-hero-wrapper">
        {/* Left Greeting & Era Timeline */}
        <div className="min-w-0 flex-1">
          <h1 className="tg-hero-item mb-2 flex items-center gap-3 font-heading text-[2.5rem] leading-[1.12] font-bold tracking-[-0.03em] text-tg-strong min-[800px]:text-[3rem]">
            {profile.greeting}
          </h1>

          <p className="tg-hero-item mb-4 max-w-[620px] text-[1.15rem] leading-[1.35] text-tg-strong/90 min-[800px]:text-[1.25rem]">
            {profile.tagline}
          </p>

          <div className="tg-hero-item mb-7 max-w-[640px] text-[1rem] leading-[1.68] text-tg-text min-[800px]:text-[1.06rem]">
            <MinimalMarkdown content={profile.bioSummary} />
          </div>

          {/* When Experience exists, show it beside the illustration; otherwise pull Education up to prevent empty space */}
          {hasExperience ? (
            <div id="experience" className="tg-hero-item scroll-mt-8">
              <h2 className="mb-3.5 font-heading text-[1.3rem] font-bold text-tg-strong">
                Experience
              </h2>

              <ul className="m-0 max-w-[640px] list-none space-y-4 p-0">
                {profile.experienceTimeline.map((exp, index) => (
                  <li
                    key={`${exp.dates}-${exp.company}-${index}`}
                    className="flex items-start gap-3.5"
                  >
                    {exp.logoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={exp.logoUrl}
                        alt={`${exp.company} logo`}
                        className="mt-0.5 h-12 w-12 shrink-0 rounded-xl border border-tg-border bg-tg-card object-cover shadow-xs min-[800px]:h-14 min-[800px]:w-14"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-tg-border bg-tg-card font-heading text-sm font-bold text-tg-accent shadow-xs min-[800px]:h-14 min-[800px]:w-14"
                      >
                        {(exp.company.trim().slice(0, 2) || "CO").toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-semibold text-tg-strong">
                          {exp.role}
                        </span>
                        <span className="text-tg-muted">·</span>
                        <span className="font-medium text-tg-accent">
                          {exp.company}
                        </span>
                        {exp.location && (
                          <span className="rounded border border-tg-border bg-tg-card/70 px-1.5 py-0.5 font-mono text-[10px] text-tg-muted">
                            {exp.location}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 font-mono text-[0.76rem] text-tg-muted tabular-nums">
                        {exp.dates}
                      </div>
                      {exp.summary && (
                        <div className="mt-1.5 text-[0.93rem] text-tg-text">
                          <MinimalMarkdown content={exp.summary} />
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            profile.educationTimeline.length > 0 && (
              <div id="education" className="tg-hero-item scroll-mt-8">
                <h2 className="mb-3.5 font-heading text-[1.3rem] font-bold text-tg-strong">
                  Education
                </h2>

                <ul className="m-0 max-w-[640px] list-none space-y-4 p-0">
                  {profile.educationTimeline.map((edu, index) => (
                    <li
                      key={`${edu.dates}-${edu.institution}-${index}`}
                      className="flex items-start gap-3.5"
                    >
                      {edu.logoUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={edu.logoUrl}
                          alt={`${edu.institution} logo`}
                          className="mt-0.5 h-12 w-12 shrink-0 rounded-xl border border-tg-border bg-tg-card object-cover shadow-xs min-[800px]:h-14 min-[800px]:w-14"
                        />
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-tg-strong">
                          {edu.institution}
                        </div>
                        <p className="m-0 mt-0.5 text-[0.94rem] leading-[1.5] text-tg-muted">
                          {edu.degree}
                        </p>
                        <div className="mt-0.5 font-mono text-[0.76rem] text-tg-muted tabular-nums">
                          {edu.dates}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}
        </div>

        {/* Right Illustration over Circular Accent Halo + Speech Bubble */}
        <div
          ref={mascotRef}
          className="tg-hero-mascot tg-hero-image-container mt-4 shrink-0"
        >
          <HeroIllustration
            kind={profile.heroIllustration}
            customUrl={profile.heroIllustrationUrl}
          />

          <aside className="tg-hero-bubble">
            <div className="mb-2">Want to say hello? Reach me at</div>
            <div className="flex items-center justify-center gap-2.5">
              <MagneticButton strength={4}>
                <a
                  href={`mailto:${profile.email}`}
                  data-cursor="card"
                  data-cursor-label="Email"
                  aria-label={`Send email to ${profile.email}`}
                  title={`Email ${profile.email}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-tg-border bg-tg-bg/80 text-tg-accent transition-colors hover:border-tg-accent hover:bg-tg-accent hover:text-tg-accent-text"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </MagneticButton>

              <MagneticButton strength={4}>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="card"
                  data-cursor-label="LinkedIn"
                  aria-label="LinkedIn profile"
                  title="LinkedIn"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-tg-border bg-tg-bg/80 text-tg-accent transition-colors hover:border-tg-accent hover:bg-tg-accent hover:text-tg-accent-text"
                >
                  <LinkedInGlyph className="h-4 w-4" />
                </a>
              </MagneticButton>

              {resumeUrl && (
                <MagneticButton strength={4}>
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="card"
                    data-cursor-label="Resume"
                    aria-label="View CV / Resume"
                    title="CV / Resume"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-tg-border bg-tg-bg/80 text-tg-accent transition-colors hover:border-tg-accent hover:bg-tg-accent hover:text-tg-accent-text"
                  >
                    <FileText className="h-4 w-4" />
                  </a>
                </MagneticButton>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Education Timeline (full-width below Experience when Experience is present) */}
      {hasExperience && profile.educationTimeline.length > 0 && (
        <div
          id="education"
          className="tg-hero-item mt-8 scroll-mt-8 border-t border-tg-border/75 pt-6"
        >
          <h2 className="mb-4 font-heading text-[1.3rem] font-bold text-tg-strong">
            Education
          </h2>

          <ul className="m-0 max-w-[780px] list-none space-y-4 p-0">
            {profile.educationTimeline.map((edu, index) => (
              <li
                key={`${edu.dates}-${edu.institution}-${index}`}
                className="flex flex-col gap-1.5 min-[700px]:flex-row min-[700px]:items-start min-[700px]:gap-4"
              >
                <span className="w-[138px] shrink-0 pt-0.5 font-mono text-[0.78rem] font-medium text-tg-muted tabular-nums">
                  {edu.dates}
                </span>

                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {edu.logoUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={edu.logoUrl}
                      alt={`${edu.institution} logo`}
                      className="mt-0.5 h-12 w-12 shrink-0 rounded-xl border border-tg-border bg-tg-card object-cover shadow-xs min-[800px]:h-14 min-[800px]:w-14"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-tg-strong">
                      {edu.institution}
                    </div>
                    <p className="m-0 mt-0.5 text-[0.94rem] leading-[1.5] text-tg-muted">
                      {edu.degree}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Technologies and Tools Strip */}
      {nonEmptySkillGroups.length > 0 && (
        <div
          id="skills"
          className="tg-hero-item mt-8 scroll-mt-8 border-t border-tg-border/75 pt-6"
        >
          <h2 className="mb-4 font-heading text-[1.3rem] font-bold text-tg-strong">
            Technologies and Tools
          </h2>

          <TooltipProvider delay={80}>
            <div className="space-y-3.5">
              {nonEmptySkillGroups.map((group) => (
                <div
                  key={group.label}
                  className="flex flex-col gap-2 min-[700px]:flex-row min-[700px]:items-center min-[700px]:gap-4"
                >
                  <span className="w-[138px] shrink-0 font-mono text-[0.78rem] font-medium text-tg-muted">
                    {group.label}
                  </span>

                  <div className="flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <Tooltip key={`${group.label}-${skill.name}`}>
                        <TooltipTrigger
                          render={
                            <span
                              aria-label={skill.name}
                              title={skill.name}
                              className="group inline-flex h-11 w-11 items-center justify-center rounded-xl border border-tg-border bg-tg-card/85 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-tg-border-hover hover:bg-tg-card hover:shadow-sm"
                            >
                              <SkillBadgeIcon
                                skill={skill}
                                size="md"
                                className="group-hover:scale-110"
                              />
                            </span>
                          }
                        />
                        <TooltipContent>{skill.name}</TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </TooltipProvider>
        </div>
      )}
    </header>
  )
})
