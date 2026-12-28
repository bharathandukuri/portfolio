"use client"

import * as React from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  Bold,
  Code,
  Eye,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pencil,
} from "lucide-react"

import { cn } from "@/lib/utils"

interface MinimalMarkdownProps {
  content: string
  inline?: boolean
  className?: string
}

export function MinimalMarkdown({
  content,
  inline = false,
  className,
}: MinimalMarkdownProps) {
  if (!content.trim()) return null

  const markdown = (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        ...(inline ? { p: ({ children }) => <>{children}</> } : {}),
        a: ({ href, children }) => (
          <a
            href={href}
            {...(href?.startsWith("http")
              ? { target: "_blank", rel: "noreferrer" }
              : {})}
          >
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  )

  if (inline) {
    return (
      <span
        className={cn(
          "inline [&_strong]:font-semibold [&_strong]:text-tg-strong [&_em]:italic [&_code]:rounded [&_code]:border [&_code]:border-tg-border [&_code]:bg-tg-card [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.86em] [&_a]:text-tg-accent [&_a]:underline [&_a]:decoration-[color-mix(in_srgb,var(--tg-accent)_45%,transparent)] [&_a]:underline-offset-[3px] hover:[&_a]:decoration-tg-accent",
          className
        )}
      >
        {markdown}
      </span>
    )
  }

  return (
    <div
      className={cn(
        "space-y-1.5 [&_p]:m-0 [&_p]:leading-[1.62] [&_strong]:font-semibold [&_strong]:text-tg-strong [&_em]:italic [&_code]:rounded [&_code]:border [&_code]:border-tg-border [&_code]:bg-tg-card [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.84em] [&_code]:text-tg-strong [&_a]:text-tg-accent [&_a]:underline [&_a]:decoration-[color-mix(in_srgb,var(--tg-accent)_45%,transparent)] [&_a]:underline-offset-[3px] hover:[&_a]:decoration-tg-accent [&_ul]:m-0 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_ol]:m-0 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_li]:leading-[1.58] [&_li::marker]:text-tg-accent",
        className
      )}
    >
      {markdown}
    </div>
  )
}

interface MinimalMarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  allowLists?: boolean
  inlinePreview?: boolean
  id?: string
  className?: string
}

export function MinimalMarkdownEditor({
  value,
  onChange,
  placeholder,
  rows = 3,
  allowLists = true,
  inlinePreview = false,
  id,
  className,
}: MinimalMarkdownEditorProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null)
  const [preview, setPreview] = React.useState(false)

  const wrapSelection = (before: string, after: string, fallback: string) => {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end) || fallback
    const next = value.slice(0, start) + before + selected + after + value.slice(end)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + before.length, start + before.length + selected.length)
    })
  }

  const prefixLines = (prefix: string, numbered = false) => {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const lineStart = value.lastIndexOf("\n", start - 1) + 1
    const nextBreak = value.indexOf("\n", end)
    const lineEnd = nextBreak === -1 ? value.length : nextBreak
    const block = value.slice(lineStart, lineEnd)
    const lines = block.split("\n")
    const transformed = lines
      .map((line, i) => {
        const cleaned = line.replace(/^(\s*([-*]|\d+\.)\s+)/, "")
        return numbered ? `${i + 1}. ${cleaned}` : `${prefix}${cleaned}`
      })
      .join("\n")
    const next = value.slice(0, lineStart) + transformed + value.slice(lineEnd)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(lineStart, lineStart + transformed.length)
    })
  }

  const btnCls =
    "inline-flex h-6 w-6 items-center justify-center rounded text-tg-muted transition-colors hover:bg-tg-card hover:text-tg-strong disabled:opacity-40"

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-tg-border bg-tg-bg transition-colors focus-within:border-tg-accent",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-tg-border bg-tg-card/60 px-2 py-1">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={preview}
            onClick={() => wrapSelection("**", "**", "bold")}
            title="Bold"
            aria-label="Bold"
            className={btnCls}
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={preview}
            onClick={() => wrapSelection("*", "*", "italic")}
            title="Italic"
            aria-label="Italic"
            className={btnCls}
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={preview}
            onClick={() => wrapSelection("`", "`", "code")}
            title="Inline code"
            aria-label="Inline code"
            className={btnCls}
          >
            <Code className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={preview}
            onClick={() => wrapSelection("[", "](https://)", "link text")}
            title="Link"
            aria-label="Link"
            className={btnCls}
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>
          {allowLists && (
            <>
              <span className="mx-1 h-3.5 w-px bg-tg-border" />
              <button
                type="button"
                disabled={preview}
                onClick={() => prefixLines("- ", false)}
                title="Bullet list"
                aria-label="Bullet list"
                className={btnCls}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={preview}
                onClick={() => prefixLines("", true)}
                title="Numbered list"
                aria-label="Numbered list"
                className={btnCls}
              >
                <ListOrdered className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>

        <div className="inline-flex items-center rounded-md border border-tg-border bg-tg-bg p-0.5">
          <button
            type="button"
            onClick={() => setPreview(false)}
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-medium transition-colors ${
              !preview
                ? "bg-tg-card text-tg-strong shadow-xs"
                : "text-tg-muted hover:text-tg-strong"
            }`}
          >
            <Pencil className="h-2.5 w-2.5" />
            <span>Write</span>
          </button>
          <button
            type="button"
            onClick={() => setPreview(true)}
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-medium transition-colors ${
              preview
                ? "bg-tg-card text-tg-strong shadow-xs"
                : "text-tg-muted hover:text-tg-strong"
            }`}
          >
            <Eye className="h-2.5 w-2.5" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {preview ? (
        <div className="min-h-[64px] px-3 py-2 text-sm text-tg-text">
          {value.trim() ? (
            <MinimalMarkdown content={value} inline={inlinePreview} />
          ) : (
            <span className="font-mono text-xs text-tg-muted">
              Nothing to preview.
            </span>
          )}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          id={id}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full resize-y bg-transparent px-3 py-2 text-sm text-tg-strong placeholder:text-tg-muted focus:outline-none"
        />
      )}
    </div>
  )
}
