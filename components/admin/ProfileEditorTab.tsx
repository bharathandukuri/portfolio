"use client"

import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  ArrowDown,
  ArrowUp,
  Code2,
  Columns2,
  Crop,
  Eye,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { useAppForm } from "@/components/form/app-form"
import { ImageEditorDialog } from "@/components/image-editor"
import {
  MarkdownEditor,
  type MarkdownViewMode,
} from "@/components/markdown-editor"
import { MarkdownPreview } from "@/components/markdown-preview"
import { SplitView } from "@/components/split-view"
import {
  HeroIllustration,
  type HeroIllustrationKind,
} from "@/components/portfolio/HeroIllustration"
import { SkillBadgeIcon } from "@/components/portfolio/SkillBadgeIcon"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  adminQueryKeys,
  getApiErrorMessage,
  saveAdminProfile,
} from "@/lib/api-client"
import { useIsMobile } from "@/hooks/use-is-mobile"
import type { SkillItem } from "@/lib/devicons"
import type { PortfolioProfileData } from "@/lib/portfolio-repo"
import { profileSchema } from "@/lib/schemas"
import { DeviconPickerDialog } from "./DeviconPickerDialog"

export type ProfileSectionMode = "about" | "experience" | "education-skills"

interface ProfileEditorTabProps {
  section: ProfileSectionMode
  initialProfile: PortfolioProfileData
  onSaved: (profile: PortfolioProfileData) => void
}

function getFirstErrorMessage(errors: unknown[]): string {
  for (const err of errors) {
    if (!err) continue
    if (typeof err === "string" && err.trim()) return err
    if (typeof err === "object" && "message" in err) {
      const msg = String((err as { message?: unknown }).message ?? "").trim()
      if (msg) return msg
    }
  }
  return "Please check the highlighted fields before saving."
}

export function ProfileEditorTab({
  section,
  initialProfile,
  onSaved,
}: ProfileEditorTabProps) {
  const queryClient = useQueryClient()
  const isMobile = useIsMobile()
  const toastIdRef = React.useRef<string | number | undefined>(undefined)

  const [pickerState, setPickerState] = React.useState<{
    open: boolean
    groupIndex: number
    itemIndex: number | null
    initialSkill: SkillItem | null
  }>({ open: false, groupIndex: 0, itemIndex: null, initialSkill: null })

  const [logoEditor, setLogoEditor] = React.useState<{
    open: boolean
    expIndex: number | null
    file: File | null
    src: string | null
  }>({ open: false, expIndex: null, file: null, src: null })

  const [heroImgEditor, setHeroImgEditor] = React.useState<{
    open: boolean
    file: File | null
    src: string | null
  }>({ open: false, file: null, src: null })

  const [eduLogoEditor, setEduLogoEditor] = React.useState<{
    open: boolean
    eduIndex: number | null
    file: File | null
    src: string | null
  }>({ open: false, eduIndex: null, file: null, src: null })

  const [moreAboutMode, setMoreAboutMode] =
    React.useState<MarkdownViewMode>("split")

  const saveMutation = useMutation({
    mutationFn: saveAdminProfile,
    onMutate: () => {
      toastIdRef.current = toast.loading("Saving changes...")
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(adminQueryKeys.profile, updated)
      onSaved(updated)
      toast.success("Changes saved.", { id: toastIdRef.current })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to save changes."), {
        id: toastIdRef.current,
      })
    },
  })

  const form = useAppForm({
    defaultValues: initialProfile,
    validators: { onSubmit: profileSchema },
    onSubmit: async ({ value }) => {
      const parsed = profileSchema.safeParse(value)
      if (!parsed.success) {
        const msg = parsed.error.issues[0]?.message ?? "Invalid profile data."
        toast.error(msg)
        return
      }
      const updated = await saveMutation
        .mutateAsync(parsed.data)
        .catch(() => null)
      if (updated) {
        form.reset(updated)
      }
    },
    onSubmitInvalid: ({ formApi }) => {
      const fieldMetaErrors = Object.values(formApi.state.fieldMeta)
        .flatMap((meta) => meta?.errors ?? [])
        .filter(Boolean)
      const message = getFirstErrorMessage([
        ...formApi.state.errors,
        ...fieldMetaErrors,
      ])
      toast.error(message)
    },
  })

  const handleLogoUpload = (
    index: number,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file || !file.type.startsWith("image/")) return
    setLogoEditor({ open: true, expIndex: index, file, src: null })
  }

  const handleEditLogo = (index: number, currentLogo?: string) => {
    setLogoEditor({
      open: true,
      expIndex: index,
      file: null,
      src: currentLogo || null,
    })
  }

  const moveItem = <T,>(items: T[], index: number, dir: -1 | 1): T[] => {
    const nextIdx = index + dir
    if (nextIdx < 0 || nextIdx >= items.length) return items
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(nextIdx, 0, moved)
    return next
  }

  const handleSkillSelected = (skill: SkillItem) => {
    const groups = form.state.values.skillGroups
    const nextGroups = groups.map((group, idx) => {
      if (idx !== pickerState.groupIndex) return group
      if (pickerState.itemIndex !== null) {
        return {
          ...group,
          items: group.items.map((item, i) =>
            i === pickerState.itemIndex ? skill : item
          ),
        }
      }
      return { ...group, items: [...group.items, skill] }
    })
    form.setFieldValue("skillGroups", nextGroups)
  }

  const headingBySection: Record<
    ProfileSectionMode,
    { title: string; subtitle: string }
  > = {
    about: {
      title: "About Page, Identity & Links",
      subtitle:
        "Edits reflect immediately across Hero, Sidebar, Footer, and Metadata.",
    },
    experience: {
      title: "Experience Timeline",
      subtitle:
        "Add 1:1 company logos, roles, and bulleted highlights with basic markdown.",
    },
    "education-skills": {
      title: "Education & Technologies and Tools",
      subtitle:
        "Manage academic entries and colorful Devicon or custom 1:1 skill icons.",
    },
  }

  const { title, subtitle } = headingBySection[section]

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tg-border pb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-tg-strong">
            {title}
          </h1>
          <p className="mt-1 text-xs text-tg-muted">{subtitle}</p>
        </div>

        <form.AppForm>
          <form.SubmitButton
            loadingLabel="Saving..."
            disabled={saveMutation.isPending}
          >
            <span className="flex items-center justify-center gap-2">
              <Save className="h-3.5 w-3.5" />
              <span>Save Changes</span>
            </span>
          </form.SubmitButton>
        </form.AppForm>
      </div>

      {/* SECTION: About & Bio */}
      {section === "about" && (
        <section className="tg-card p-5">
          <FieldGroup>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <form.AppField name="siteName">
                {(field) => <field.TextField label="Site Name" required />}
              </form.AppField>
              <form.AppField name="authorShort">
                {(field) => <field.TextField label="Short Name" required />}
              </form.AppField>
              <form.AppField name="fullName">
                {(field) => <field.TextField label="Full Name" required />}
              </form.AppField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <form.AppField name="greeting">
                {(field) => <field.TextField label="Hero Greeting" required />}
              </form.AppField>
              <form.AppField name="tagline">
                {(field) => <field.TextField label="Hero Tagline" />}
              </form.AppField>
            </div>

            <form.AppField name="bioSummary">
              {(field) => (
                <field.MinimalMarkdownField
                  label="Hero Bio Summary"
                  description="Supports bold, italic, inline code, links, and lists."
                  rows={3}
                  placeholder="Write a concise bio..."
                />
              )}
            </form.AppField>

            <form.Subscribe selector={(s) => s.values.authorShort}>
              {(authorShort) => (
                <form.AppField name="sidebarBlurb">
                  {(field) => (
                    <field.MinimalMarkdownField
                      label={`Sidebar Blurb (follows “I’m ${authorShort}, …”)`}
                      rows={2}
                      allowLists={false}
                      inlinePreview
                      placeholder="CS (AI & ML ’27) undergrad building web apps and backend systems."
                    />
                  )}
                </form.AppField>
              )}
            </form.Subscribe>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <form.AppField name="email">
                {(field) => (
                  <field.TextField label="Email" type="email" required />
                )}
              </form.AppField>
              <form.AppField name="githubUrl">
                {(field) => (
                  <field.TextField label="GitHub URL" type="url" required />
                )}
              </form.AppField>
              <form.AppField name="linkedinUrl">
                {(field) => (
                  <field.TextField label="LinkedIn URL" type="url" required />
                )}
              </form.AppField>
            </div>

            {/* Hero Illustration Selector */}
            <form.Subscribe
              selector={(s) => ({
                kind: s.values.heroIllustration,
                customUrl: s.values.heroIllustrationUrl,
              })}
            >
              {({ kind, customUrl }) => {
                const presets: Array<{
                  id: HeroIllustrationKind
                  label: string
                }> = [
                  { id: "moonknight", label: "Moon Knight" },
                  { id: "crt", label: "Retro CRT Desk" },
                  { id: "custom", label: "Custom Image" },
                ]
                return (
                  <Field>
                    <FieldLabel>Hero Illustration</FieldLabel>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {presets.map((preset) => {
                        const active = kind === preset.id
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              form.setFieldValue("heroIllustration", preset.id)
                            }
                            className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition-colors ${
                              active
                                ? "border-tg-accent bg-tg-accent/10 ring-1 ring-tg-accent/40"
                                : "border-tg-border bg-tg-bg/60 hover:border-tg-border-hover"
                            }`}
                          >
                            <div className="flex h-20 w-24 items-center justify-center overflow-hidden rounded-lg bg-tg-card/60 p-1">
                              {preset.id === "custom" ? (
                                customUrl ? (
                                  <HeroIllustration
                                    kind="custom"
                                    customUrl={customUrl}
                                    className="h-full w-full object-contain"
                                  />
                                ) : (
                                  <Upload className="h-5 w-5 text-tg-muted" />
                                )
                              ) : (
                                <HeroIllustration
                                  kind={preset.id}
                                  className="h-full w-full object-contain"
                                />
                              )}
                            </div>
                            <span className="text-xs font-medium text-tg-strong">
                              {preset.label}
                            </span>
                          </button>
                        )
                      })}
                    </div>

                    {kind === "custom" && (
                      <div className="mt-2 flex flex-wrap items-end gap-2.5">
                        <div className="min-w-[220px] flex-1">
                          <form.AppField name="heroIllustrationUrl">
                            {(field) => (
                              <field.TextField
                                label="Custom Illustration URL (or upload)"
                                placeholder="https://example.com/illustration.png"
                              />
                            )}
                          </form.AppField>
                        </div>
                        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-tg-border bg-tg-card px-3 text-xs font-medium whitespace-nowrap text-tg-strong transition-colors hover:border-tg-accent hover:text-tg-accent">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              e.target.value = ""
                              if (!file || !file.type.startsWith("image/"))
                                return
                              setHeroImgEditor({
                                open: true,
                                file,
                                src: null,
                              })
                            }}
                          />
                        </label>
                        {customUrl && (
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            onClick={() =>
                              setHeroImgEditor({
                                open: true,
                                file: null,
                                src: customUrl,
                              })
                            }
                            title="Crop & edit illustration"
                            aria-label="Edit custom illustration"
                          >
                            <Crop className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    )}
                  </Field>
                )
              }}
            </form.Subscribe>

            <form.AppField name="moreAbout">
              {(moreField) => {
                const editorPane = (
                  <div className="h-full min-h-0">
                    <MarkdownEditor
                      modelPath="profile-more-about.md"
                      height="100%"
                      value={{
                        content: moreField.state.value,
                        uploadedImages: [],
                      }}
                      onChange={(val) => moreField.handleChange(val.content)}
                      className="[&>div]:rounded-none [&>div]:border-0 [&>div]:shadow-none"
                      editorOptions={{
                        fontSize: 14,
                        lineHeight: 24,
                        wordWrap: true,
                        lineNumbers: false,
                      }}
                      placeholder="Write about your journey, passions, interests, or anything else you want to share..."
                    />
                  </div>
                )
                const previewPane = (
                  <div className="h-full min-h-0 bg-tg-card">
                    <MarkdownPreview
                      content={moreField.state.value}
                      font="sans"
                      proseClassName="px-5 py-5 pb-16"
                      emptyMessage="Preview of your More About Me section."
                    />
                  </div>
                )
                return (
                  <Field>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <FieldLabel>
                          More About Me (shown after Projects)
                        </FieldLabel>
                        <p className="text-xs text-tg-muted">
                          Share your journey, passions, and interests in
                          Markdown.
                        </p>
                      </div>
                      <div className="inline-flex items-center rounded-lg border border-tg-border bg-tg-bg p-0.5">
                        {(
                          [
                            { id: "edit", label: "Editor", icon: Code2 },
                            { id: "split", label: "Split", icon: Columns2 },
                            { id: "preview", label: "Preview", icon: Eye },
                          ] as const
                        ).map((m) => {
                          const Icon = m.icon
                          const active = moreAboutMode === m.id
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setMoreAboutMode(m.id)}
                              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                                active
                                  ? "bg-tg-card text-tg-strong shadow-xs"
                                  : "text-tg-muted hover:text-tg-strong"
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                              <span>{m.label}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                    <div className="h-[520px] w-full overflow-hidden rounded-lg border border-tg-border bg-tg-card md:h-[380px]">
                      {moreAboutMode === "edit" && editorPane}
                      {moreAboutMode === "preview" && previewPane}
                      {moreAboutMode === "split" && (
                        <SplitView
                          orientation={isMobile ? "vertical" : "horizontal"}
                          firstPane={editorPane}
                          secondPane={previewPane}
                          withHandle
                          defaultSize={50}
                          minSize={25}
                          maxSize={75}
                        />
                      )}
                    </div>
                  </Field>
                )
              }}
            </form.AppField>
          </FieldGroup>
        </section>
      )}

      {/* SECTION: Experience */}
      {section === "experience" && (
        <section className="tg-card space-y-4 p-5">
          <form.AppField name="experienceTimeline" mode="array">
            {(expArray) => (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-base font-bold text-tg-strong">
                      Work &amp; Internship History
                    </h2>
                    <p className="text-xs text-tg-muted">
                      Add 1:1 company logos and write highlights as bullet
                      points.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      expArray.insertValue(0, {
                        dates: "2026 – Present",
                        role: "",
                        company: "",
                        location: "",
                        logoUrl: "",
                        summary: "- ",
                      })
                    }
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Experience</span>
                  </Button>
                </div>

                {expArray.state.value.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-tg-border px-4 py-8 text-center text-sm text-tg-muted">
                    No experience entries yet. Click{" "}
                    <strong className="text-tg-strong">Add Experience</strong>{" "}
                    to add a role.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {expArray.state.value.map((exp, index) => (
                      <div
                        key={index}
                        className="rounded-lg border border-tg-border bg-tg-bg/60 p-4"
                      >
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-tg-muted">
                            Role #{index + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() =>
                                form.setFieldValue(
                                  "experienceTimeline",
                                  moveItem(expArray.state.value, index, -1)
                                )
                              }
                              aria-label="Move experience up"
                              className="rounded p-1 text-tg-muted hover:bg-tg-card hover:text-tg-strong disabled:opacity-35"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={
                                index === expArray.state.value.length - 1
                              }
                              onClick={() =>
                                form.setFieldValue(
                                  "experienceTimeline",
                                  moveItem(expArray.state.value, index, 1)
                                )
                              }
                              aria-label="Move experience down"
                              className="rounded p-1 text-tg-muted hover:bg-tg-card hover:text-tg-strong disabled:opacity-35"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => expArray.removeValue(index)}
                              aria-label="Remove experience"
                              className="rounded p-1 text-tg-muted hover:bg-destructive/15 hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <FieldGroup>
                          <div className="flex flex-wrap items-end gap-3">
                            {exp.logoUrl ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={exp.logoUrl}
                                alt={exp.company || "Company logo"}
                                className="h-12 w-12 shrink-0 rounded-xl border border-tg-border bg-tg-card object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-tg-border bg-tg-card font-mono text-[11px] text-tg-muted">
                                1:1
                              </div>
                            )}

                            <div className="min-w-[200px] flex-1">
                              <form.AppField
                                name={`experienceTimeline[${index}].logoUrl`}
                              >
                                {(field) => (
                                  <field.TextField
                                    label="Company Logo URL (or upload 1:1)"
                                    placeholder="https://example.com/logo.png"
                                  />
                                )}
                              </form.AppField>
                            </div>

                            <div className="flex items-center gap-2 pb-0.5">
                              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-tg-border bg-tg-card px-3 text-xs font-medium whitespace-nowrap text-tg-strong transition-colors hover:border-tg-accent hover:text-tg-accent">
                                <Upload className="h-3.5 w-3.5" />
                                <span>Upload</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleLogoUpload(index, e)}
                                />
                              </label>
                              {exp.logoUrl && (
                                <>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-sm"
                                    onClick={() =>
                                      handleEditLogo(index, exp.logoUrl)
                                    }
                                    title="Crop logo (1:1)"
                                    aria-label="Edit company logo"
                                  >
                                    <Crop className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-sm"
                                    onClick={() =>
                                      form.setFieldValue(
                                        "experienceTimeline",
                                        form.state.values.experienceTimeline.map(
                                          (item, i) =>
                                            i === index
                                              ? { ...item, logoUrl: "" }
                                              : item
                                        )
                                      )
                                    }
                                    aria-label="Remove logo"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <form.AppField
                              name={`experienceTimeline[${index}].dates`}
                            >
                              {(field) => (
                                <field.TextField
                                  label="Dates"
                                  placeholder="May 2026 – Jul 2026"
                                  required
                                />
                              )}
                            </form.AppField>
                            <form.AppField
                              name={`experienceTimeline[${index}].role`}
                            >
                              {(field) => (
                                <field.TextField
                                  label="Role / Title"
                                  placeholder="Software Engineering Intern"
                                  required
                                />
                              )}
                            </form.AppField>
                            <form.AppField
                              name={`experienceTimeline[${index}].company`}
                            >
                              {(field) => (
                                <field.TextField
                                  label="Company"
                                  placeholder="Acme Cloud"
                                  required
                                />
                              )}
                            </form.AppField>
                            <form.AppField
                              name={`experienceTimeline[${index}].location`}
                            >
                              {(field) => (
                                <field.TextField
                                  label="Location (optional)"
                                  placeholder="Remote"
                                />
                              )}
                            </form.AppField>
                          </div>

                          <form.AppField
                            name={`experienceTimeline[${index}].summary`}
                          >
                            {(field) => (
                              <field.MinimalMarkdownField
                                label="Impact & Highlights (bullet points)"
                                rows={4}
                                placeholder={
                                  "- Built Spring Boot REST APIs.\n- Cut query latency with composite indexes."
                                }
                              />
                            )}
                          </form.AppField>
                        </FieldGroup>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </form.AppField>
        </section>
      )}

      {/* SECTION: Education & Skills */}
      {section === "education-skills" && (
        <>
          <section className="tg-card space-y-4 p-5">
            <form.AppField name="educationTimeline" mode="array">
              {(eduArray) => (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-base font-bold text-tg-strong">
                        Education Timeline
                      </h2>
                      <p className="text-xs text-tg-muted">
                        Add, reorder, or edit schools and degrees.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        eduArray.pushValue({
                          dates: "",
                          institution: "",
                          degree: "",
                          logoUrl: "",
                        })
                      }
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Education</span>
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {eduArray.state.value.map((edu, index) => (
                      <div
                        key={index}
                        className="rounded-lg border border-tg-border bg-tg-bg/60 p-3.5"
                      >
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-tg-muted">
                            Entry #{index + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() =>
                                form.setFieldValue(
                                  "educationTimeline",
                                  moveItem(eduArray.state.value, index, -1)
                                )
                              }
                              aria-label="Move education up"
                              className="rounded p-1 text-tg-muted hover:bg-tg-card hover:text-tg-strong disabled:opacity-35"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={
                                index === eduArray.state.value.length - 1
                              }
                              onClick={() =>
                                form.setFieldValue(
                                  "educationTimeline",
                                  moveItem(eduArray.state.value, index, 1)
                                )
                              }
                              aria-label="Move education down"
                              className="rounded p-1 text-tg-muted hover:bg-tg-card hover:text-tg-strong disabled:opacity-35"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => eduArray.removeValue(index)}
                              aria-label="Remove education"
                              className="rounded p-1 text-tg-muted hover:bg-destructive/15 hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <FieldGroup>
                          <div className="flex flex-wrap items-end gap-3">
                            {edu.logoUrl ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={edu.logoUrl}
                                alt={edu.institution || "College logo"}
                                className="h-12 w-12 shrink-0 rounded-xl border border-tg-border bg-tg-card object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-tg-border bg-tg-card font-mono text-[11px] text-tg-muted">
                                1:1
                              </div>
                            )}

                            <div className="min-w-[200px] flex-1">
                              <form.AppField
                                name={`educationTimeline[${index}].logoUrl`}
                              >
                                {(field) => (
                                  <field.TextField
                                    label="College / University Logo URL (or upload 1:1)"
                                    placeholder="https://example.com/college-logo.png"
                                  />
                                )}
                              </form.AppField>
                            </div>

                            <div className="flex items-center gap-2 pb-0.5">
                              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-tg-border bg-tg-card px-3 text-xs font-medium whitespace-nowrap text-tg-strong transition-colors hover:border-tg-accent hover:text-tg-accent">
                                <Upload className="h-3.5 w-3.5" />
                                <span>Upload</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0]
                                    e.target.value = ""
                                    if (!file || !file.type.startsWith("image/"))
                                      return
                                    setEduLogoEditor({
                                      open: true,
                                      eduIndex: index,
                                      file,
                                      src: null,
                                    })
                                  }}
                                />
                              </label>
                              {edu.logoUrl && (
                                <>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-sm"
                                    onClick={() =>
                                      setEduLogoEditor({
                                        open: true,
                                        eduIndex: index,
                                        file: null,
                                        src: edu.logoUrl || null,
                                      })
                                    }
                                    title="Crop logo (1:1)"
                                    aria-label="Edit college logo"
                                  >
                                    <Crop className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-sm"
                                    onClick={() =>
                                      form.setFieldValue(
                                        "educationTimeline",
                                        form.state.values.educationTimeline.map(
                                          (item, i) =>
                                            i === index
                                              ? { ...item, logoUrl: "" }
                                              : item
                                        )
                                      )
                                    }
                                    aria-label="Remove college logo"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[150px_1fr]">
                            <form.AppField
                              name={`educationTimeline[${index}].dates`}
                            >
                              {(field) => (
                                <field.TextField
                                  label="Dates"
                                  placeholder="2023 – 2027"
                                  required
                                />
                              )}
                            </form.AppField>
                            <form.AppField
                              name={`educationTimeline[${index}].institution`}
                            >
                              {(field) => (
                                <field.TextField
                                  label="Institution"
                                  placeholder="College / University"
                                  required
                                />
                              )}
                            </form.AppField>
                          </div>

                          <form.AppField
                            name={`educationTimeline[${index}].degree`}
                          >
                            {(field) => (
                              <field.TextField
                                label="Degree / Course"
                                placeholder="B.Tech. in Computer Science..."
                                required
                              />
                            )}
                          </form.AppField>
                        </FieldGroup>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </form.AppField>
          </section>

          <section className="tg-card space-y-4 p-5">
            <form.AppField name="skillGroups" mode="array">
              {(skillArray) => (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-base font-bold text-tg-strong">
                        Technologies and Tools (Devicon &amp; 1:1 Icons)
                      </h2>
                      <p className="text-xs text-tg-muted">
                        Only colorful icons are shown on your About page. Click
                        any icon to change it.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        skillArray.pushValue({ label: "New Group", items: [] })
                      }
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Group</span>
                    </Button>
                  </div>

                  <TooltipProvider delay={80}>
                    <div className="space-y-4">
                      {skillArray.state.value.map((group, groupIndex) => (
                        <div
                          key={groupIndex}
                          className="rounded-lg border border-tg-border bg-tg-bg/60 p-4"
                        >
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div className="w-full max-w-xs">
                              <form.AppField
                                name={`skillGroups[${groupIndex}].label`}
                              >
                                {(field) => (
                                  <field.TextField
                                    aria-label="Skill group label"
                                    required
                                  />
                                )}
                              </form.AppField>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setPickerState({
                                    open: true,
                                    groupIndex,
                                    itemIndex: null,
                                    initialSkill: null,
                                  })
                                }
                              >
                                <Plus className="h-3.5 w-3.5" />
                                <span>Add Icon</span>
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  skillArray.removeValue(groupIndex)
                                }
                                className="text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete group</span>
                              </Button>
                            </div>
                          </div>

                          <Field>
                            <FieldLabel className="sr-only">
                              {group.label} icons
                            </FieldLabel>
                            {group.items.length === 0 ? (
                              <p className="font-mono text-xs text-tg-muted">
                                No icons in this group yet. Click “Add Icon”.
                              </p>
                            ) : (
                              <div className="flex flex-wrap gap-2.5">
                                {group.items.map((skill, itemIndex) => (
                                  <div
                                    key={`${skill.name}-${itemIndex}`}
                                    className="group relative"
                                  >
                                    <Tooltip>
                                      <TooltipTrigger
                                        render={
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setPickerState({
                                                open: true,
                                                groupIndex,
                                                itemIndex,
                                                initialSkill: skill,
                                              })
                                            }
                                            aria-label={`Edit ${skill.name} icon`}
                                            className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-tg-border bg-tg-card shadow-xs transition-all hover:border-tg-accent hover:shadow-sm"
                                          >
                                            <SkillBadgeIcon
                                              skill={skill}
                                              size="md"
                                            />
                                          </button>
                                        }
                                      />
                                      <TooltipContent>
                                        {skill.name} (click to edit)
                                      </TooltipContent>
                                    </Tooltip>

                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        const nextGroups =
                                          form.state.values.skillGroups.map(
                                            (g, gi) =>
                                              gi === groupIndex
                                                ? {
                                                    ...g,
                                                    items: g.items.filter(
                                                      (_, i) => i !== itemIndex
                                                    ),
                                                  }
                                                : g
                                          )
                                        form.setFieldValue(
                                          "skillGroups",
                                          nextGroups
                                        )
                                      }}
                                      title={`Remove ${skill.name}`}
                                      aria-label={`Remove ${skill.name}`}
                                      className="absolute -top-1.5 -right-1.5 z-10 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-tg-border bg-tg-bg text-tg-muted opacity-0 shadow-xs transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:border-destructive hover:bg-destructive hover:text-white"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </Field>
                        </div>
                      ))}
                    </div>
                  </TooltipProvider>
                </>
              )}
            </form.AppField>
          </section>

          <DeviconPickerDialog
            key={`${pickerState.open ? "open" : "closed"}-${pickerState.groupIndex}-${pickerState.itemIndex ?? "new"}`}
            open={pickerState.open}
            onOpenChange={(open) =>
              setPickerState((prev) =>
                open
                  ? { ...prev, open }
                  : {
                      open: false,
                      groupIndex: prev.groupIndex,
                      itemIndex: null,
                      initialSkill: null,
                    }
              )
            }
            initialSkill={pickerState.initialSkill}
            onSelect={handleSkillSelected}
          />
        </>
      )}

      <ImageEditorDialog
        open={logoEditor.open}
        onOpenChange={(open) => setLogoEditor((prev) => ({ ...prev, open }))}
        title="Crop Company Logo (1:1)"
        emptyTitle="Upload Company Logo"
        initialFile={logoEditor.file}
        initialSrc={logoEditor.src}
        aspectPresets={["1:1"]}
        defaultAspect="1:1"
        allowAltText={false}
        submitLabel="Apply Logo"
        onApply={(result) => {
          if (logoEditor.expIndex !== null) {
            const targetIdx = logoEditor.expIndex
            form.setFieldValue(
              "experienceTimeline",
              form.state.values.experienceTimeline.map((item, i) =>
                i === targetIdx ? { ...item, logoUrl: result.dataUrl } : item
              )
            )
          }
          setLogoEditor({ open: false, expIndex: null, file: null, src: null })
        }}
      />

      <ImageEditorDialog
        open={heroImgEditor.open}
        onOpenChange={(open) => setHeroImgEditor((prev) => ({ ...prev, open }))}
        title="Crop Hero Illustration (1:1)"
        emptyTitle="Upload Hero Illustration"
        initialFile={heroImgEditor.file}
        initialSrc={heroImgEditor.src}
        aspectPresets={["1:1"]}
        defaultAspect="1:1"
        allowAltText={false}
        submitLabel="Apply Illustration"
        onApply={(result) => {
          form.setFieldValue("heroIllustration", "custom")
          form.setFieldValue("heroIllustrationUrl", result.dataUrl)
          setHeroImgEditor({ open: false, file: null, src: null })
        }}
      />

      <ImageEditorDialog
        open={eduLogoEditor.open}
        onOpenChange={(open) =>
          setEduLogoEditor((prev) => ({ ...prev, open }))
        }
        title="Crop College / University Logo (1:1)"
        emptyTitle="Upload College Logo"
        initialFile={eduLogoEditor.file}
        initialSrc={eduLogoEditor.src}
        aspectPresets={["1:1"]}
        defaultAspect="1:1"
        allowAltText={false}
        submitLabel="Apply Logo"
        onApply={(result) => {
          if (eduLogoEditor.eduIndex !== null) {
            const targetIdx = eduLogoEditor.eduIndex
            form.setFieldValue(
              "educationTimeline",
              form.state.values.educationTimeline.map((item, i) =>
                i === targetIdx ? { ...item, logoUrl: result.dataUrl } : item
              )
            )
          }
          setEduLogoEditor({
            open: false,
            eduIndex: null,
            file: null,
            src: null,
          })
        }}
      />
    </form>
  )
}
