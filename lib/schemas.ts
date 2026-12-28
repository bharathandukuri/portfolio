import { z } from "zod"

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true
      try {
        const parsed = new URL(val)
        return parsed.protocol === "http:" || parsed.protocol === "https:"
      } catch {
        return false
      }
    },
    { message: "Must be a valid http(s) URL." }
  )

const requiredUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required.")
  .refine(
    (val) => {
      try {
        const parsed = new URL(val)
        return parsed.protocol === "http:" || parsed.protocol === "https:"
      } catch {
        return false
      }
    },
    { message: "Must be a valid http(s) URL." }
  )

export const skillItemSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required."),
  icon: z.string().trim().min(1, "Skill icon or image URL is required."),
})

export const skillGroupSchema = z.object({
  label: z.string().trim().min(1, "Group label is required."),
  items: z.array(skillItemSchema),
})

export const educationEntrySchema = z.object({
  dates: z.string().trim().min(1, "Dates are required."),
  institution: z.string().trim().min(1, "Institution is required."),
  degree: z.string().trim().min(1, "Degree is required."),
  logoUrl: z.string().trim().optional(),
})

export const experienceEntrySchema = z.object({
  dates: z.string().trim().min(1, "Dates are required."),
  role: z.string().trim().min(1, "Role is required."),
  company: z.string().trim().min(1, "Company is required."),
  location: z.string().trim().optional(),
  logoUrl: z.string().trim().optional(),
  summary: z.string(),
})

export const profileSchema = z.object({
  siteName: z.string().trim().min(1, "Site name is required."),
  authorShort: z.string().trim().min(1, "Short name is required."),
  fullName: z.string().trim().min(1, "Full name is required."),
  sidebarBlurb: z.string().trim(),
  greeting: z.string().trim().min(1, "Greeting is required."),
  tagline: z.string().trim(),
  bioSummary: z.string(),
  moreAbout: z.string(),
  heroIllustration: z.enum(["moonknight", "crt", "custom"]),
  heroIllustrationUrl: z.string().trim().optional(),
  email: z.string().trim().email("Enter a valid email address."),
  githubUrl: requiredUrlSchema,
  githubHandle: z.string().trim(),
  linkedinUrl: requiredUrlSchema,
  educationTimeline: z.array(educationEntrySchema),
  experienceTimeline: z.array(experienceEntrySchema),
  skillGroups: z.array(skillGroupSchema),
})

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required.")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only."),
  name: z.string().trim().min(1, "Project name is required."),
  year: z.string().trim().min(4, "Enter a valid year (e.g. 2026)."),
  tech: z.array(z.string().trim().min(1)),
  tagline: z.string().trim().min(1, "Short description is required."),
  highlight: z.boolean(),
  pinnedOrder: z.number().int().optional(),
  content: z.string(),
  demoUrl: optionalUrlSchema.optional(),
  repoUrl: requiredUrlSchema,
})

export const adminLoginSchema = z.object({
  passcode: z.string().min(1, "Passcode is required."),
})

export const adminSetupSchema = z
  .object({
    passcode: z.string().min(4, "Passcode must be at least 4 characters."),
    confirmPasscode: z.string().min(1, "Confirm your passcode."),
  })
  .refine((data) => data.passcode === data.confirmPasscode, {
    message: "Passcodes do not match.",
    path: ["confirmPasscode"],
  })

export const changePasscodeSchema = z.object({
  currentPasscode: z.string().min(1, "Current passcode is required."),
  nextPasscode: z
    .string()
    .min(4, "New passcode must be at least 4 characters."),
})

export const reorderSlugsSchema = z.object({
  reorderSlugs: z.array(z.string().min(1)),
})

export const reorderPinnedSlugsSchema = z.object({
  reorderPinnedSlugs: z.array(z.string().min(1)),
})

export const togglePinSchema = z.object({
  togglePin: z.object({
    slug: z.string().min(1),
    highlight: z.boolean(),
  }),
})

export const dailySongSchema = z.object({
  id: z.number().int().positive().optional(),
  songDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format."),
  title: z.string().trim().min(1, "Song title is required."),
  artist: z.string().trim(),
  url: requiredUrlSchema,
  thumbnailUrl: optionalUrlSchema,
  note: z.string().trim(),
})

export const songLookupSchema = z.object({
  url: z.string().trim().min(1, "Paste a YouTube Music link."),
})

export const resumeExternalUrlSchema = z.object({
  url: requiredUrlSchema,
  label: z.string().trim(),
})

export type DailySongFormValues = z.infer<typeof dailySongSchema>
export type ResumeExternalUrlValues = z.infer<typeof resumeExternalUrlSchema>

export type ProfileFormValues = z.infer<typeof profileSchema>
export type ProjectFormValues = z.infer<typeof projectSchema>
export type SkillFormValues = z.infer<typeof skillItemSchema>
export type AdminLoginValues = z.infer<typeof adminLoginSchema>
export type AdminSetupValues = z.infer<typeof adminSetupSchema>
export type ChangePasscodeValues = z.infer<typeof changePasscodeSchema>
