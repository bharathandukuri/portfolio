"use client"

import * as React from "react"
import Link from "next/link"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  ArrowUpDown,
  Code2,
  Columns2,
  ExternalLink,
  Eye,
  FilePenLine,
  Hash,
  Pin,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { useAppForm } from "@/components/form/app-form"
import {
  MarkdownEditor,
  type MarkdownEditorValue,
  type MarkdownViewMode,
} from "@/components/markdown-editor"
import {
  MarkdownPreview,
  toggleTaskAtLine,
} from "@/components/markdown-preview"
import type { UploadedImage } from "@/components/markdown-toolbar"
import { SplitView } from "@/components/split-view"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import type { GardenProject } from "@/data/garden"
import { useIsMobile } from "@/hooks/use-is-mobile"
import { useScrollSync } from "@/hooks/use-scroll-sync"
import {
  adminQueryKeys,
  deleteAdminProject,
  getApiErrorMessage,
  reorderAdminPinnedProjects,
  reorderAdminProjects,
  saveAdminProject,
  toggleAdminProjectPin,
} from "@/lib/api-client"
import { projectSchema, type ProjectFormValues } from "@/lib/schemas"
import { slugifyInput } from "@/lib/slugify"
import { ProjectsOrderBoard } from "./ProjectsOrderBoard"

interface ProjectsEditorTabProps {
  projects: GardenProject[]
  githubUrlFallback: string
  onProjectsUpdated: (projects: GardenProject[]) => void
}

type ProjectsWorkspaceMode = "edit" | "order"

const VIEW_MODES: Array<{
  id: MarkdownViewMode
  label: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  { id: "edit", label: "Editor", icon: Code2 },
  { id: "split", label: "Split", icon: Columns2 },
  { id: "preview", label: "Preview", icon: Eye },
]

function createBlankProject(repoUrlFallback: string): GardenProject {
  return {
    slug: "",
    name: "",
    year: String(new Date().getFullYear()),
    tech: [],
    tagline: "",
    highlight: false,
    content: "",
    demoUrl: "",
    repoUrl: repoUrlFallback,
  }
}

function toProjectFormValues(project: GardenProject): ProjectFormValues {
  return {
    slug: project.slug,
    name: project.name,
    year: project.year,
    tech: project.tech,
    tagline: project.tagline,
    highlight: project.highlight,
    pinnedOrder: project.pinnedOrder,
    content: project.content,
    demoUrl: project.demoUrl ?? "",
    repoUrl: project.repoUrl,
  }
}

function inlineAssetImages(
  markdown: string,
  uploadedImages: UploadedImage[]
): string {
  if (!uploadedImages.length) return markdown
  const byId = new Map(uploadedImages.map((img) => [img.fileId, img.url]))
  return markdown.replace(/asset:([A-Za-z0-9_-]{4,64})/g, (full, fileId) => {
    return byId.get(fileId) ?? full
  })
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
  return "Please check the highlighted project fields."
}

export function ProjectsEditorTab({
  projects,
  githubUrlFallback,
  onProjectsUpdated,
}: ProjectsEditorTabProps) {
  const queryClient = useQueryClient()
  const isMobile = useIsMobile()
  const initialProject = projects[0] ?? createBlankProject(githubUrlFallback)
  const [workspaceMode, setWorkspaceMode] =
    React.useState<ProjectsWorkspaceMode>("edit")
  const [selectedSlug, setSelectedSlug] = React.useState<string | null>(
    projects[0]?.slug ?? null
  )
  const [originalSlug, setOriginalSlug] = React.useState<string | undefined>(
    projects[0]?.slug
  )
  const [uploadedImages, setUploadedImages] = React.useState<UploadedImage[]>(
    []
  )
  const [editorMode, setEditorMode] = React.useState<MarkdownViewMode>("split")
  const [editorInstanceKey, setEditorInstanceKey] = React.useState(
    projects[0]?.slug ?? "__new__"
  )
  const newCounterRef = React.useRef(0)
  const toastIdRef = React.useRef<string | number | undefined>(undefined)
  const [techInput, setTechInput] = React.useState("")
  const [confirmDelete, setConfirmDelete] = React.useState(false)

  const syncProjects = (nextProjects: GardenProject[]) => {
    queryClient.setQueryData(adminQueryKeys.projects, nextProjects)
    onProjectsUpdated(nextProjects)
  }

  const saveMutation = useMutation({
    mutationFn: saveAdminProject,
    onMutate: () => {
      toastIdRef.current = toast.loading("Saving project...")
    },
    onSuccess: (nextProjects, variables) => {
      syncProjects(nextProjects)
      const saved =
        nextProjects.find((p) => p.slug === variables.project.slug) ??
        nextProjects[0]
      if (saved) {
        selectProject(saved)
      }
      toast.success(`Saved "${variables.project.name}"`, {
        id: toastIdRef.current,
      })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to save project."), {
        id: toastIdRef.current,
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteAdminProject,
    onMutate: () => {
      toastIdRef.current = toast.loading("Deleting project...")
    },
    onSuccess: (nextProjects) => {
      syncProjects(nextProjects)
      const next = nextProjects[0]
      if (next) {
        selectProject(next)
      } else {
        startNewProject()
      }
      setConfirmDelete(false)
      toast.success("Project deleted.", { id: toastIdRef.current })
    },
    onError: (err) => {
      setConfirmDelete(false)
      toast.error(getApiErrorMessage(err, "Failed to delete project."), {
        id: toastIdRef.current,
      })
    },
  })

  const pinMutation = useMutation({
    mutationFn: toggleAdminProjectPin,
    onMutate: ({ highlight }) => {
      toastIdRef.current = toast.loading(
        highlight ? "Pinning project..." : "Unpinning project..."
      )
    },
    onSuccess: (nextProjects, variables) => {
      syncProjects(nextProjects)
      if (originalSlug === variables.slug) {
        form.setFieldValue("highlight", variables.highlight)
      }
      toast.success(
        variables.highlight
          ? "Pinned to About page."
          : "Unpinned from About page.",
        { id: toastIdRef.current }
      )
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to update pin status."), {
        id: toastIdRef.current,
      })
    },
  })

  const reorderAllMutation = useMutation({
    mutationFn: reorderAdminProjects,
    onMutate: () => {
      toastIdRef.current = toast.loading("Saving projects order...")
    },
    onSuccess: (nextProjects) => {
      syncProjects(nextProjects)
      toast.success("All projects order updated.", { id: toastIdRef.current })
    },
    onError: (err) => {
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.projects })
      toast.error(getApiErrorMessage(err, "Failed to save order."), {
        id: toastIdRef.current,
      })
    },
  })

  const reorderPinnedMutation = useMutation({
    mutationFn: reorderAdminPinnedProjects,
    onMutate: () => {
      toastIdRef.current = toast.loading("Saving pinned showcase order...")
    },
    onSuccess: (nextProjects) => {
      syncProjects(nextProjects)
      toast.success("Pinned showcase order updated.", {
        id: toastIdRef.current,
      })
    },
    onError: (err) => {
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.projects })
      toast.error(getApiErrorMessage(err, "Failed to save pinned order."), {
        id: toastIdRef.current,
      })
    },
  })

  const [defaults, setDefaults] = React.useState(() =>
    toProjectFormValues(initialProject)
  )
  const loadValues = (values: typeof defaults) => {
    setDefaults(values)
    form.reset(values)
  }

  const form = useAppForm({
    defaultValues: defaults,
    validators: { onSubmit: projectSchema },
    onSubmit: async ({ value }) => {
      const cleanSlug = slugifyInput(value.slug || value.name)
      const payload: ProjectFormValues = {
        ...value,
        slug: cleanSlug,
        demoUrl: value.demoUrl?.trim() ?? "",
        content: inlineAssetImages(value.content, uploadedImages),
      }
      await saveMutation
        .mutateAsync({ project: payload, originalSlug })
        .catch(() => {})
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

  const { previewRef, handleEditorReady, syncEditorToPreview } = useScrollSync({
    mode: editorMode,
    enabled: workspaceMode === "edit",
  })

  const pinnedCount = React.useMemo(
    () => projects.filter((p) => p.highlight).length,
    [projects]
  )

  const selectProject = (project: GardenProject) => {
    setSelectedSlug(project.slug)
    setOriginalSlug(project.slug)
    loadValues(toProjectFormValues(project))
    setUploadedImages([])
    setEditorInstanceKey(project.slug)
    setConfirmDelete(false)
  }

  const startNewProject = () => {
    const blank = createBlankProject(githubUrlFallback)
    setWorkspaceMode("edit")
    setSelectedSlug(null)
    setOriginalSlug(undefined)
    loadValues(toProjectFormValues(blank))
    setUploadedImages([])
    newCounterRef.current += 1
    setEditorInstanceKey(`__new__-${newCounterRef.current}`)
    setConfirmDelete(false)
  }

  const addTechTag = () => {
    const raw = techInput.trim()
    if (!raw) return
    const items = raw
      .split(",")
      .map((s) => s.trim().replace(/^#/, ""))
      .filter(Boolean)
    if (items.length === 0) return
    const current = form.state.values.tech
    form.setFieldValue("tech", Array.from(new Set([...current, ...items])))
    setTechInput("")
  }

  const handleTogglePin = async (project: GardenProject) => {
    await pinMutation
      .mutateAsync({ slug: project.slug, highlight: !project.highlight })
      .catch(() => {})
  }

  const handleReorderAll = async (nextList: GardenProject[]) => {
    syncProjects(nextList)
    await reorderAllMutation
      .mutateAsync(nextList.map((item) => item.slug))
      .catch(() => {})
  }

  const handleReorderPinned = async (nextPinnedList: GardenProject[]) => {
    const orderMap = new Map(nextPinnedList.map((p, index) => [p.slug, index]))
    const optimistic = projects.map((p) =>
      orderMap.has(p.slug) ? { ...p, pinnedOrder: orderMap.get(p.slug) } : p
    )
    syncProjects(optimistic)
    await reorderPinnedMutation
      .mutateAsync(nextPinnedList.map((item) => item.slug))
      .catch(() => {})
  }

  return (
    <div className="w-full space-y-5">
      {/* Header & Separate Layouts Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tg-border pb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-tg-strong">
            Projects
          </h1>
          <p className="mt-1 text-xs text-tg-muted">
            {projects.length} total · {pinnedCount} pinned to About
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-lg border border-tg-border bg-tg-bg p-0.5">
            <button
              type="button"
              onClick={() => setWorkspaceMode("edit")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                workspaceMode === "edit"
                  ? "bg-tg-card text-tg-strong shadow-xs"
                  : "text-tg-muted hover:text-tg-strong"
              }`}
            >
              <FilePenLine className="h-3.5 w-3.5" />
              <span>Edit Projects</span>
            </button>

            <button
              type="button"
              onClick={() => setWorkspaceMode("order")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                workspaceMode === "order"
                  ? "bg-tg-card text-tg-strong shadow-xs"
                  : "text-tg-muted hover:text-tg-strong"
              }`}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Order &amp; Pin</span>
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={startNewProject}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Project</span>
          </Button>
        </div>
      </div>

      {/* Separate Order & Pin Layout */}
      {workspaceMode === "order" ? (
        <ProjectsOrderBoard
          projects={projects}
          onReorderAll={handleReorderAll}
          onReorderPinned={handleReorderPinned}
          onTogglePin={handleTogglePin}
        />
      ) : (
        <div className="grid w-full grid-cols-1 gap-5 xl:grid-cols-[240px_minmax(0,1fr)]">
          {/* Simple Project List */}
          <aside className="tg-card h-fit max-h-[210px] overflow-y-auto p-2.5 xl:max-h-none">
            <div className="space-y-0.5">
              {projects.map((project) => {
                const active = selectedSlug === project.slug
                return (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => selectProject(project)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                      active
                        ? "bg-tg-accent/12 font-medium text-tg-strong"
                        : "text-tg-text hover:bg-tg-bg/70 hover:text-tg-strong"
                    }`}
                  >
                    <span className="truncate">{project.name}</span>
                    {project.highlight && (
                      <Pin className="h-3 w-3 shrink-0 text-tg-accent" />
                    )}
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Full-Width Project Form + Content Editor */}
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              void form.handleSubmit()
            }}
            className="w-full min-w-0 space-y-5"
          >
            <div className="tg-card space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tg-border pb-3">
                <form.Subscribe selector={(s) => s.values.name}>
                  {(name) => (
                    <h2 className="font-heading text-lg font-bold text-tg-strong">
                      {originalSlug
                        ? `Editing "${name || originalSlug}"`
                        : "New Project"}
                    </h2>
                  )}
                </form.Subscribe>

                <div className="flex flex-wrap items-center gap-3">
                  {originalSlug && (
                    <Link
                      href={`/projects/${originalSlug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 font-mono text-xs text-tg-accent hover:underline"
                    >
                      <span>/projects/{originalSlug}</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}

                  <form.AppForm>
                    <form.SubmitButton
                      loadingLabel="Saving..."
                      disabled={saveMutation.isPending}
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Save className="h-3.5 w-3.5" />
                        <span>Save Project</span>
                      </span>
                    </form.SubmitButton>
                  </form.AppForm>
                </div>
              </div>

              <FieldGroup>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <form.AppField
                      name="name"
                      listeners={{
                        onChange: ({ value }) => {
                          if (!originalSlug) {
                            form.setFieldValue("slug", slugifyInput(value))
                          }
                        },
                      }}
                    >
                      {(field) => (
                        <field.TextField
                          label="Project Name"
                          placeholder="LedgerFlow API"
                          required
                        />
                      )}
                    </form.AppField>
                  </div>

                  <div className="md:col-span-4">
                    <form.AppField name="slug">
                      {(field) => (
                        <field.InputGroupField
                          label="Slug"
                          startAddon={
                            <span className="font-mono text-xs">
                              /projects/
                            </span>
                          }
                          placeholder="ledgerflow-api"
                          className="font-mono"
                          required
                        />
                      )}
                    </form.AppField>
                  </div>

                  <div className="md:col-span-1">
                    <form.AppField name="year">
                      {(field) => (
                        <field.TextField
                          label="Year"
                          placeholder="2026"
                          required
                        />
                      )}
                    </form.AppField>
                  </div>

                  <div className="flex items-end pb-2 md:col-span-2">
                    <form.AppField name="highlight">
                      {(field) => <field.CheckboxField label="Pin to About" />}
                    </form.AppField>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <form.AppField name="tagline">
                    {(field) => (
                      <field.TextareaField
                        label="Short Description"
                        rows={2}
                        placeholder="Concise summary shown on project cards..."
                        required
                      />
                    )}
                  </form.AppField>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <form.AppField name="repoUrl">
                      {(field) => (
                        <field.TextField
                          label="GitHub / Source URL"
                          type="url"
                          required
                        />
                      )}
                    </form.AppField>
                    <form.AppField name="demoUrl">
                      {(field) => (
                        <field.TextField
                          label="Live Demo URL (optional)"
                          type="url"
                          placeholder="https://..."
                        />
                      )}
                    </form.AppField>
                  </div>
                </div>

                <form.AppField name="tech">
                  {(techField) => (
                    <Field>
                      <FieldLabel>Hashtags</FieldLabel>
                      <div className="flex flex-wrap gap-1.5">
                        {techField.state.value.map((tag) => (
                          <span key={tag} className="tg-tag pr-1">
                            <span>#{tag}</span>
                            <button
                              type="button"
                              onClick={() =>
                                techField.handleChange(
                                  techField.state.value.filter((t) => t !== tag)
                                )
                              }
                              aria-label={`Remove ${tag}`}
                              className="ml-1 text-tg-muted hover:text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="mt-1 flex max-w-xl gap-2">
                        <InputGroup>
                          <InputGroupAddon align="inline-start">
                            <Hash className="size-3.5" />
                          </InputGroupAddon>
                          <InputGroupInput
                            value={techInput}
                            onChange={(e) => setTechInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                addTechTag()
                              }
                            }}
                            placeholder="Java, Spring Boot, PostgreSQL"
                          />
                        </InputGroup>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addTechTag}
                        >
                          Add
                        </Button>
                      </div>
                    </Field>
                  )}
                </form.AppField>
              </FieldGroup>
            </div>

            <form.AppField name="content">
              {(contentField) => {
                const editorPane = (
                  <div className="h-full min-h-0">
                    <MarkdownEditor
                      key={editorInstanceKey}
                      modelPath={`project-content-${originalSlug ?? "new"}.md`}
                      height="100%"
                      value={{
                        content: contentField.state.value,
                        uploadedImages,
                      }}
                      onChange={(val: MarkdownEditorValue) => {
                        contentField.handleChange(val.content)
                        setUploadedImages(val.uploadedImages)
                      }}
                      onEditorReady={handleEditorReady}
                      className="[&>div]:rounded-none [&>div]:border-0 [&>div]:shadow-none"
                      editorOptions={{
                        fontSize: 14,
                        lineHeight: 24,
                        wordWrap: true,
                        lineNumbers: true,
                      }}
                      placeholder="Write your project documentation, architecture notes, code blocks, math ($x^2$), or ```mermaid diagrams..."
                    />
                  </div>
                )

                const previewPane = (
                  <div className="h-full min-h-0 bg-tg-card">
                    <MarkdownPreview
                      content={contentField.state.value}
                      images={uploadedImages}
                      font="sans"
                      scrollRef={previewRef}
                      onScroll={syncEditorToPreview}
                      onToggleTask={(line) =>
                        contentField.handleChange(
                          toggleTaskAtLine(contentField.state.value, line)
                        )
                      }
                      proseClassName="px-6 py-6 pb-24"
                      emptyMessage="Project writeup preview will appear here."
                    />
                  </div>
                )

                return (
                  <div className="tg-card space-y-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-heading text-base font-bold text-tg-strong">
                          Project Content
                        </h3>
                        <p className="text-xs text-tg-muted">
                          Leave empty if this project only links to Source/Demo.
                        </p>
                      </div>

                      <div className="inline-flex items-center rounded-lg border border-tg-border bg-tg-bg p-0.5">
                        {VIEW_MODES.map((m) => {
                          const Icon = m.icon
                          const active = editorMode === m.id
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setEditorMode(m.id)}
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

                    <div className="h-[520px] w-full overflow-hidden rounded-lg border border-tg-border bg-tg-card md:h-[620px]">
                      {editorMode === "edit" && editorPane}
                      {editorMode === "preview" && previewPane}
                      {editorMode === "split" && (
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
                  </div>
                )
              }}
            </form.AppField>

            {originalSlug && (
              <div className="flex items-center justify-end gap-2">
                {!confirmDelete ? (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Project</span>
                  </Button>
                ) : (
                  <>
                    <span className="text-xs text-destructive">
                      Confirm delete?
                    </span>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={deleteMutation.isPending}
                      onClick={() =>
                        void deleteMutation
                          .mutateAsync(originalSlug)
                          .catch(() => {})
                      }
                    >
                      Yes, Delete
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmDelete(false)}
                    >
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  )
}
