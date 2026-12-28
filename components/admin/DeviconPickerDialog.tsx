"use client"

import * as React from "react"
import { Crop, Image as ImageIcon, Link2, Search, Sparkles, Upload } from "lucide-react"

import { useAppForm } from "@/components/form/app-form"
import { ImageEditorDialog } from "@/components/image-editor"
import { SkillBadgeIcon } from "@/components/portfolio/SkillBadgeIcon"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FieldGroup } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { DEVICON_CATALOG, type SkillItem } from "@/lib/devicons"
import { skillItemSchema } from "@/lib/schemas"

interface DeviconPickerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialSkill?: SkillItem | null
  onSelect: (skill: SkillItem) => void
}

type PickerTab = "devicon" | "custom"

export function DeviconPickerDialog({
  open,
  onOpenChange,
  initialSkill,
  onSelect,
}: DeviconPickerDialogProps) {
  const [tab, setTab] = React.useState<PickerTab>("devicon")
  const [query, setQuery] = React.useState("")
  const [showAll, setShowAll] = React.useState(false)

  // ImageEditor modal state (fixed 1:1)
  const [editorOpen, setEditorOpen] = React.useState(false)
  const [editorFile, setEditorFile] = React.useState<File | null>(null)
  const [editorSrc, setEditorSrc] = React.useState<string | null>(null)

  const resetPickerState = (skill?: SkillItem | null) => {
    const nextIcon = skill?.icon ?? ""
    const isCustom =
      nextIcon.startsWith("http://") ||
      nextIcon.startsWith("https://") ||
      nextIcon.startsWith("data:image/")
    setTab(isCustom ? "custom" : "devicon")
    setQuery("")
    setShowAll(false)
    form.reset({
      name: skill?.name ?? "",
      icon: nextIcon,
    })
    setEditorOpen(false)
    setEditorFile(null)
    setEditorSrc(null)
  }

  const form = useAppForm({
    defaultValues: {
      name: initialSkill?.name ?? "",
      icon: initialSkill?.icon ?? "",
    },
    validators: { onSubmit: skillItemSchema },
    onSubmit: ({ value }) => {
      onSelect({ name: value.name.trim(), icon: value.icon.trim() })
      resetPickerState(null)
      onOpenChange(false)
    },
  })

  const handleOpenChange = (next: boolean) => {
    resetPickerState(next ? initialSkill : null)
    onOpenChange(next)
  }

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return DEVICON_CATALOG
    return DEVICON_CATALOG.filter(
      (entry) =>
        entry.label.toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q) ||
        entry.path.toLowerCase().includes(q) ||
        entry.keywords.some((kw) => kw.includes(q))
    )
  }, [query])

  const visibleIcons = React.useMemo(() => {
    if (query.trim() || showAll) return filtered
    return filtered.slice(0, 96)
  }, [filtered, query, showAll])

  const handleFilePick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file || !file.type.startsWith("image/")) return
    setEditorFile(file)
    setEditorSrc(null)
    setEditorOpen(true)
  }

  const handleEditCurrentImage = () => {
    const currentIcon = form.state.values.icon.trim()
    setEditorFile(null)
    setEditorSrc(currentIcon || null)
    setEditorOpen(true)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          className="max-h-[90dvh] w-[94vw] max-w-4xl overflow-y-auto overscroll-contain sm:w-[92vw] sm:max-w-4xl"
          data-native-cursor
        >
          <DialogHeader>
            <DialogTitle>
              {initialSkill
                ? `Edit Skill: ${initialSkill.name}`
                : "Add Skill Icon"}
            </DialogTitle>
            <DialogDescription>
              Choose from all {DEVICON_CATALOG.length} official Devicon icons,
              or upload / link a custom 1:1 image with crop &amp; edit tools.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              {/* Name + Live Preview */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
                <form.AppField name="name">
                  {(field) => (
                    <field.TextField
                      label="Skill Name (tooltip label)"
                      placeholder="e.g. Spring Boot"
                      required
                    />
                  )}
                </form.AppField>

                <form.Subscribe
                  selector={(state) => ({
                    name: state.values.name,
                    icon: state.values.icon,
                  })}
                >
                  {({ name, icon }) => (
                    <div className="flex items-end">
                      <div
                        title={name || "Icon preview"}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card"
                      >
                        <SkillBadgeIcon
                          skill={{ name: name || "Preview", icon }}
                          size="md"
                        />
                      </div>
                    </div>
                  )}
                </form.Subscribe>
              </div>

              {/* Source Mode Tabs */}
              <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
                <button
                  type="button"
                  onClick={() => setTab("devicon")}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    tab === "devicon"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Devicon Library ({DEVICON_CATALOG.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("custom")}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    tab === "custom"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>Upload / Image URL</span>
                </button>
              </div>

              {tab === "devicon" ? (
                <div className="space-y-2.5">
                  <InputGroup>
                    <InputGroupAddon align="inline-start">
                      <Search className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={`Search all ${DEVICON_CATALOG.length} Devicon icons (e.g. java, spring, docker, rust)...`}
                    />
                  </InputGroup>

                  <form.Subscribe selector={(s) => s.values.icon}>
                    {(currentIcon) => (
                      <div className="grid max-h-[300px] grid-cols-4 gap-2 overflow-y-auto rounded-lg border border-border bg-muted/20 p-2.5 sm:grid-cols-6 md:grid-cols-8">
                        {visibleIcons.map((entry) => {
                          const selected = currentIcon === entry.path
                          return (
                            <button
                              key={entry.id}
                              type="button"
                              onClick={() => {
                                form.setFieldValue("icon", entry.path)
                                if (
                                  !form.state.values.name.trim() ||
                                  !initialSkill
                                ) {
                                  form.setFieldValue("name", entry.label)
                                }
                              }}
                              title={entry.label}
                              className={`flex flex-col items-center justify-center gap-1 rounded-lg border p-2 text-center transition-all ${
                                selected
                                  ? "border-primary bg-primary/10 ring-1 ring-primary"
                                  : "border-border/60 bg-card hover:border-primary/60"
                              }`}
                            >
                              <SkillBadgeIcon
                                skill={{ name: entry.label, icon: entry.path }}
                                size="md"
                              />
                              <span className="w-full truncate text-[9px] font-medium text-foreground">
                                {entry.label}
                              </span>
                            </button>
                          )
                        })}

                        {filtered.length === 0 && (
                          <div className="col-span-full py-8 text-center font-mono text-xs text-muted-foreground">
                            No Devicon icon matched “{query}”. Switch to “Upload
                            / Image URL” to add a custom icon.
                          </div>
                        )}
                      </div>
                    )}
                  </form.Subscribe>

                  {!query.trim() && filtered.length > visibleIcons.length && (
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        Showing {visibleIcons.length} of {filtered.length} icons
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAll(true)}
                        className="font-medium text-primary hover:underline"
                      >
                        Show all {filtered.length} icons
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-4">
                  <form.AppField name="icon">
                    {(field) => (
                      <field.InputGroupField
                        label="Image URL or Devicon Path"
                        placeholder="https://example.com/icon.png or java/java-original.svg"
                        startAddon={<Link2 className="size-4" />}
                        className="font-mono"
                      />
                    )}
                  </form.AppField>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/60">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload &amp; Edit (1:1)</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFilePick}
                      />
                    </label>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleEditCurrentImage}
                    >
                      <Crop className="h-3.5 w-3.5" />
                      <span>Open Image Editor (1:1)</span>
                    </Button>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    Aspect ratio is fixed to 1:1 so all skill icon tiles stay
                    uniform.
                  </p>
                </div>
              )}

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetPickerState(null)
                    onOpenChange(false)
                  }}
                >
                  Cancel
                </Button>
                <form.AppForm>
                  <form.SubmitButton>
                    {initialSkill ? "Update Skill" : "Add Skill"}
                  </form.SubmitButton>
                </form.AppForm>
              </DialogFooter>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>

      <ImageEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        title="Crop Skill Icon (1:1)"
        emptyTitle="Upload Skill Icon"
        initialFile={editorFile}
        initialSrc={editorSrc}
        aspectPresets={["1:1"]}
        defaultAspect="1:1"
        allowAltText={false}
        submitLabel="Apply Icon"
        onApply={(result) => {
          form.setFieldValue("icon", result.dataUrl)
          setTab("custom")
          setEditorFile(null)
          setEditorSrc(null)
        }}
      />
    </>
  )
}
