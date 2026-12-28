import { NextResponse } from "next/server"

import { requireAdminRequest } from "@/lib/admin-auth"
import {
  deleteProject,
  getArticles,
  getProjects,
  reorderPinnedProjects,
  reorderProjects,
  toggleProjectPin,
  upsertProject,
} from "@/lib/portfolio-repo"
import {
  projectSchema,
  reorderPinnedSlugsSchema,
  reorderSlugsSchema,
  togglePinSchema,
} from "@/lib/schemas"

export async function GET() {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) {
    return unauthorized
  }
  const [projects, articles] = await Promise.all([getProjects(), getArticles()])
  return NextResponse.json({ projects, articles })
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) {
    return unauthorized
  }

  try {
    const raw = (await request.json()) as Record<string, unknown>

    if ("reorderSlugs" in raw) {
      const parsed = reorderSlugsSchema.safeParse(raw)
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid order payload." },
          { status: 400 }
        )
      }
      const projects = await reorderProjects(parsed.data.reorderSlugs)
      return NextResponse.json({ projects })
    }

    if ("reorderPinnedSlugs" in raw) {
      const parsed = reorderPinnedSlugsSchema.safeParse(raw)
      if (!parsed.success) {
        return NextResponse.json(
          {
            error:
              parsed.error.issues[0]?.message ?? "Invalid pinned order payload.",
          },
          { status: 400 }
        )
      }
      const projects = await reorderPinnedProjects(
        parsed.data.reorderPinnedSlugs
      )
      return NextResponse.json({ projects })
    }

    if ("togglePin" in raw) {
      const parsed = togglePinSchema.safeParse(raw)
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid pin payload." },
          { status: 400 }
        )
      }
      const projects = await toggleProjectPin(
        parsed.data.togglePin.slug,
        parsed.data.togglePin.highlight
      )
      return NextResponse.json({ projects })
    }

    const parsedProject = projectSchema.safeParse(raw.project)
    if (!parsedProject.success) {
      return NextResponse.json(
        {
          error:
            parsedProject.error.issues[0]?.message ?? "Invalid project data.",
        },
        { status: 400 }
      )
    }

    const originalSlug =
      typeof raw.originalSlug === "string" ? raw.originalSlug : undefined

    const projects = await upsertProject(
      {
        ...parsedProject.data,
        demoUrl: parsedProject.data.demoUrl || undefined,
      },
      originalSlug
    )
    return NextResponse.json({ projects })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save project." },
      { status: 400 }
    )
  }
}

export async function DELETE(request: Request) {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) {
    return unauthorized
  }

  try {
    const url = new URL(request.url)
    const slug = url.searchParams.get("slug")
    if (!slug) {
      return NextResponse.json(
        { error: "Project slug is required." },
        { status: 400 }
      )
    }
    const result = await deleteProject(slug, false)
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete project." },
      { status: 400 }
    )
  }
}
