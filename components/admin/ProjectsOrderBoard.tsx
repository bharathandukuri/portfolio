"use client"

import * as React from "react"
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Pin, X } from "lucide-react"

import type { GardenProject } from "@/data/garden"

interface ProjectsOrderBoardProps {
  projects: GardenProject[]
  onReorderAll: (nextList: GardenProject[]) => Promise<void>
  onReorderPinned: (nextPinnedList: GardenProject[]) => Promise<void>
  onTogglePin: (project: GardenProject) => Promise<void>
}

interface SortableAllRowProps {
  project: GardenProject
  onTogglePin: (project: GardenProject) => Promise<void>
}

function SortableAllRow({ project, onTogglePin }: SortableAllRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.slug })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : undefined,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 rounded-lg border bg-tg-bg/85 px-3 py-2.5 transition-shadow ${
        isDragging
          ? "border-tg-accent bg-tg-card shadow-md ring-1 ring-tg-accent/40"
          : "border-tg-border hover:border-tg-border-hover"
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Drag ${project.name}`}
        className="flex h-7 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-tg-muted hover:text-tg-strong active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <span className="min-w-0 flex-1 truncate text-sm font-medium text-tg-strong">
        {project.name}
      </span>

      <button
        type="button"
        onClick={() => void onTogglePin(project)}
        className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors ${
          project.highlight
            ? "border-tg-accent/40 bg-tg-accent/15 text-tg-accent"
            : "border-tg-border bg-tg-card text-tg-muted hover:text-tg-strong"
        }`}
      >
        <Pin className="h-3 w-3" />
        <span>{project.highlight ? "Pinned" : "Pin"}</span>
      </button>
    </div>
  )
}

interface SortablePinnedRowProps {
  project: GardenProject
  index: number
  onUnpin: (project: GardenProject) => Promise<void>
}

function SortablePinnedRow({
  project,
  index,
  onUnpin,
}: SortablePinnedRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.slug })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : undefined,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 rounded-lg border bg-tg-bg/85 px-3 py-2.5 transition-shadow ${
        isDragging
          ? "border-tg-accent bg-tg-card shadow-md ring-1 ring-tg-accent/40"
          : "border-tg-border hover:border-tg-border-hover"
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Drag pinned ${project.name}`}
        className="flex h-7 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-tg-muted hover:text-tg-strong active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <span className="w-5 shrink-0 font-mono text-[11px] font-semibold text-tg-accent tabular-nums">
        {index + 1}.
      </span>

      <span className="min-w-0 flex-1 truncate text-sm font-medium text-tg-strong">
        {project.name}
      </span>

      <button
        type="button"
        onClick={() => void onUnpin(project)}
        aria-label={`Unpin ${project.name}`}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-tg-muted hover:bg-destructive/10 hover:text-destructive"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

export function ProjectsOrderBoard({
  projects,
  onReorderAll,
  onReorderPinned,
  onTogglePin,
}: ProjectsOrderBoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const pinnedProjects = React.useMemo(
    () =>
      projects
        .filter((p) => p.highlight)
        .sort((a, b) => (a.pinnedOrder ?? 0) - (b.pinnedOrder ?? 0)),
    [projects]
  )

  const handleAllDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = projects.findIndex((p) => p.slug === active.id)
    const newIndex = projects.findIndex((p) => p.slug === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    void onReorderAll(arrayMove(projects, oldIndex, newIndex))
  }

  const handlePinnedDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = pinnedProjects.findIndex((p) => p.slug === active.id)
    const newIndex = pinnedProjects.findIndex((p) => p.slug === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    void onReorderPinned(arrayMove(pinnedProjects, oldIndex, newIndex))
  }

  return (
    <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Layout 1: Order All Projects & Pin */}
      <section className="tg-card space-y-3 p-5">
        <div className="flex items-center justify-between gap-2 border-b border-tg-border pb-3">
          <h2 className="font-heading text-base font-bold text-tg-strong">
            All Projects
          </h2>
          <span className="font-mono text-[11px] text-tg-muted tabular-nums">
            {projects.length}
          </span>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleAllDragEnd}
        >
          <SortableContext
            items={projects.map((p) => p.slug)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {projects.map((project) => (
                <SortableAllRow
                  key={project.slug}
                  project={project}
                  onTogglePin={onTogglePin}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </section>

      {/* Layout 2: Order Pinned Showcase */}
      <section className="tg-card space-y-3 p-5">
        <div className="flex items-center justify-between gap-2 border-b border-tg-border pb-3">
          <h2 className="font-heading text-base font-bold text-tg-strong">
            Pinned on About
          </h2>
          <span className="font-mono text-[11px] text-tg-accent tabular-nums">
            {pinnedProjects.length} pinned
          </span>
        </div>

        {pinnedProjects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-tg-border px-4 py-10 text-center text-xs text-tg-muted">
            Pin projects from the left list to showcase them on About.
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handlePinnedDragEnd}
          >
            <SortableContext
              items={pinnedProjects.map((p) => p.slug)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {pinnedProjects.map((project, index) => (
                  <SortablePinnedRow
                    key={project.slug}
                    project={project}
                    index={index}
                    onUnpin={onTogglePin}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </section>
    </div>
  )
}
