"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Home } from "lucide-react"

import {
  MarkdownPreview,
  toggleTaskAtLine,
} from "@/components/markdown-preview"
import type { GardenArticle } from "@/data/garden"

interface ArticleReaderViewProps {
  article: GardenArticle
  prevArticle: GardenArticle | null
  nextArticle: GardenArticle | null
}

export function ArticleReaderView({
  article,
  prevArticle,
  nextArticle,
}: ArticleReaderViewProps) {
  const [markdown, setMarkdown] = React.useState(article.markdown)

  const handleToggleTask = React.useCallback((line: number) => {
    setMarkdown((prev) => toggleTaskAtLine(prev, line))
  }, [])

  return (
    <article className="pt-2 min-[800px]:pt-6">
      {/* Top Breadcrumb Navigation */}
      <nav
        aria-label="Article navigation"
        className="mb-6 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 font-mono text-xs text-tg-muted">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-tg-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Projects</span>
          </Link>
          <span>/</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 transition-colors hover:text-tg-accent"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-tg-muted">
          <span>{article.readTime}</span>
        </div>
      </nav>

      {/* Article Header */}
      <header className="mb-7 border-b border-tg-border pb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2.5 font-mono text-xs text-tg-muted">
          <span className="tg-chip">
            <span className="tg-chip-highlight">{article.topic}</span>
          </span>
          <span>·</span>
          <time className="tabular-nums">{article.date}</time>
        </div>

        <h1 className="font-heading text-[2rem] leading-[1.15] font-bold tracking-[-0.025em] text-tg-strong min-[800px]:text-[2.6rem]">
          {article.title}
        </h1>

        <p className="mt-3 max-w-[65ch] text-[1.05rem] leading-[1.6] text-tg-muted">
          {article.summary}
        </p>

        {article.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {article.tags.map((tag) => (
              <span key={tag} className="tg-tag">
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* bharath-ui MarkdownPreview Content */}
      <div className="tg-card overflow-hidden">
        <MarkdownPreview
          content={markdown}
          font="sans"
          typesetClassName="typeset-docs max-w-[48em]"
          showCodeLineNumbers
          onToggleTask={handleToggleTask}
        />
      </div>

      {/* Prev / Next Navigation */}
      {(prevArticle || nextArticle) && (
        <nav
          aria-label="Adjacent articles"
          className="mt-8 grid grid-cols-1 gap-3 border-t border-tg-border pt-6 sm:grid-cols-2"
        >
          {prevArticle ? (
            <Link
              href={`/articles/${prevArticle.slug}`}
              className="tg-card tg-card-highlight group flex flex-col items-start gap-1 p-4 text-left"
            >
              <span className="inline-flex items-center gap-1 font-mono text-xs text-tg-muted">
                <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
                <span>Previous</span>
              </span>
              <span className="font-heading text-sm font-semibold text-tg-strong transition-colors group-hover:text-tg-accent">
                {prevArticle.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextArticle && (
            <Link
              href={`/articles/${nextArticle.slug}`}
              className="tg-card tg-card-highlight group flex flex-col items-end gap-1 p-4 text-right"
            >
              <span className="inline-flex items-center gap-1 font-mono text-xs text-tg-muted">
                <span>Next</span>
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="font-heading text-sm font-semibold text-tg-strong transition-colors group-hover:text-tg-accent">
                {nextArticle.title}
              </span>
            </Link>
          )}
        </nav>
      )}
    </article>
  )
}
