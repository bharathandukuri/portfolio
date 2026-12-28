import { NextResponse } from "next/server"

import type { GardenArticle } from "@/data/garden"
import { requireAdminRequest } from "@/lib/admin-auth"
import {
  deleteArticle,
  getArticles,
  upsertArticle,
} from "@/lib/portfolio-repo"

export async function GET() {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) {
    return unauthorized
  }
  return NextResponse.json({ articles: await getArticles() })
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminRequest()
  if (unauthorized) {
    return unauthorized
  }

  try {
    const body = (await request.json()) as {
      article?: GardenArticle
      originalSlug?: string
    }

    if (!body.article?.title) {
      return NextResponse.json(
        { error: "Article title is required." },
        { status: 400 }
      )
    }

    const articles = await upsertArticle(body.article, body.originalSlug)
    return NextResponse.json({ articles })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save article." },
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
        { error: "Article slug is required." },
        { status: 400 }
      )
    }
    const result = await deleteArticle(slug)
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete article." },
      { status: 400 }
    )
  }
}
