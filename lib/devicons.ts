import deviconCatalogJson from "./devicon-catalog.json"

export interface SkillItem {
  name: string
  icon: string // Devicon path like "java/java-original.svg" or full URL / data URI
}

export interface DeviconEntry {
  id: string
  label: string
  path: string
  keywords: string[]
  color?: string
}

const DEVICON_CDN_BASE =
  "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons"

export const DEVICON_CATALOG: DeviconEntry[] =
  deviconCatalogJson as DeviconEntry[]

// Icons whose official "original" or "plain" SVG is dark/black and needs inversion in dark mode
export const DARK_INVERT_PATHS = new Set<string>([
  "nextjs/nextjs-original.svg",
  "express/express-original.svg",
  "flask/flask-original.svg",
  "github/github-original.svg",
  "vercel/vercel-original.svg",
  "bash/bash-original.svg",
  "prisma/prisma-original.svg",
  "apachekafka/apachekafka-original.svg",
  "rust/rust-original.svg",
  "django/django-plain.svg",
  "apple/apple-original.svg",
  "markdown/markdown-original.svg",
  "notion/notion-original.svg",
  "threejs/threejs-original.svg",
  "unity/unity-original.svg",
  "denojs/denojs-original.svg",
  "bun/bun-original.svg",
  "symfony/symfony-original.svg",
  "handlebars/handlebars-original.svg",
  "socketio/socketio-original.svg",
  "solidity/solidity-original.svg",
  "sqlalchemy/sqlalchemy-original.svg",
])

const ALIAS_MAP: Record<string, string> = {
  java: "java/java-original.svg",
  "spring boot": "spring/spring-original.svg",
  spring: "spring/spring-original.svg",
  reactjs: "react/react-original.svg",
  react: "react/react-original.svg",
  "next.js": "nextjs/nextjs-original.svg",
  nextjs: "nextjs/nextjs-original.svg",
  nodejs: "nodejs/nodejs-original.svg",
  "node.js": "nodejs/nodejs-original.svg",
  node: "nodejs/nodejs-original.svg",
  typescript: "typescript/typescript-original.svg",
  ts: "typescript/typescript-original.svg",
  javascript: "javascript/javascript-original.svg",
  js: "javascript/javascript-original.svg",
  python: "python/python-original.svg",
  py: "python/python-original.svg",
  bash: "bash/bash-original.svg",
  shell: "bash/bash-original.svg",
  html: "html5/html5-original.svg",
  html5: "html5/html5-original.svg",
  css: "css3/css3-original.svg",
  css3: "css3/css3-original.svg",
  tailwind: "tailwindcss/tailwindcss-original.svg",
  "tailwind css": "tailwindcss/tailwindcss-original.svg",
  tailwindcss: "tailwindcss/tailwindcss-original.svg",
  "rest apis": "swagger/swagger-original.svg",
  "rest api": "swagger/swagger-original.svg",
  rest: "swagger/swagger-original.svg",
  postgresql: "postgresql/postgresql-original.svg",
  postgres: "postgresql/postgresql-original.svg",
  mysql: "mysql/mysql-original.svg",
  mongodb: "mongodb/mongodb-original.svg",
  mongo: "mongodb/mongodb-original.svg",
  redis: "redis/redis-original.svg",
  sqlite: "sqlite/sqlite-original.svg",
  aws: "amazonwebservices/amazonwebservices-original-wordmark.svg",
  docker: "docker/docker-original.svg",
  kubernetes: "kubernetes/kubernetes-original.svg",
  linux: "linux/linux-original.svg",
  git: "git/git-original.svg",
  github: "github/github-original.svg",
  "vs code": "vscode/vscode-original.svg",
  vscode: "vscode/vscode-original.svg",
  "c++": "cplusplus/cplusplus-original.svg",
  cpp: "cplusplus/cplusplus-original.svg",
  "c#": "csharp/csharp-original.svg",
  go: "go/go-original-wordmark.svg",
  golang: "go/go-original-wordmark.svg",
}

const DARK_COLOR_HEX = new Set(["#000000", "#010101", "#111111", "#181717", "#231f20"])

export function getDeviconUrl(icon: string): string {
  const trimmed = icon.trim()
  if (!trimmed) return ""
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:image/")
  ) {
    return trimmed
  }
  const clean = trimmed.replace(/^\/+/, "")
  return `${DEVICON_CDN_BASE}/${clean}`
}

export function guessDeviconPath(name: string): string {
  const key = name.trim().toLowerCase()
  if (ALIAS_MAP[key]) {
    return ALIAS_MAP[key]
  }
  const found = DEVICON_CATALOG.find(
    (entry) =>
      entry.id === key ||
      entry.label.toLowerCase() === key ||
      entry.keywords.includes(key)
  )
  return found?.path ?? ""
}

export function normalizeSkillItem(raw: unknown): SkillItem | null {
  if (typeof raw === "string") {
    const name = raw.trim()
    if (!name) return null
    return { name, icon: guessDeviconPath(name) }
  }
  if (raw && typeof raw === "object") {
    const obj = raw as { name?: unknown; icon?: unknown }
    const name = String(obj.name ?? "").trim()
    if (!name) return null
    const icon = String(obj.icon ?? "").trim() || guessDeviconPath(name)
    return { name, icon }
  }
  return null
}

export function shouldInvertInDark(icon: string): boolean {
  const clean = icon.trim().replace(/^\/+/, "")
  if (DARK_INVERT_PATHS.has(clean)) return true
  const entry = DEVICON_CATALOG.find((item) => item.path === clean)
  if (entry?.color && DARK_COLOR_HEX.has(entry.color.toLowerCase())) {
    return true
  }
  return false
}
