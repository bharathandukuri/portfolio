import { revalidatePath } from "next/cache"

import type {
  EducationEntry,
  ExperienceEntry,
  GardenArticle,
  GardenProject,
  ProjectCategory,
  SkillGroup,
} from "@/data/garden"
import type { HeroIllustrationKind } from "@/components/portfolio/HeroIllustration"
import { normalizeSkillItem, type SkillItem } from "./devicons"
import { getDb } from "./db"
import { slugifyInput } from "./slugify"

export { slugifyInput }

export interface PortfolioProfileData {
  siteName: string
  authorShort: string
  fullName: string
  sidebarBlurb: string
  greeting: string
  tagline: string
  bioSummary: string
  moreAbout: string
  heroIllustration: HeroIllustrationKind
  heroIllustrationUrl?: string
  email: string
  githubUrl: string
  githubHandle: string
  linkedinUrl: string
  educationTimeline: EducationEntry[]
  experienceTimeline: ExperienceEntry[]
  skillGroups: SkillGroup[]
}

export interface PortfolioSnapshot {
  profile: PortfolioProfileData
  projects: GardenProject[]
  articles: GardenArticle[]
}

interface ProfileRow {
  site_name: string
  author_short: string
  full_name: string
  sidebar_blurb: string
  greeting: string
  tagline: string
  bio_summary: string
  more_about: string
  hero_illustration: string
  hero_illustration_url: string
  email: string
  github_url: string
  github_handle: string
  linkedin_url: string
}

interface EducationRow {
  dates: string
  institution: string
  degree: string
  logo_url: string
}

interface ExperienceRow {
  dates: string
  role: string
  company: string
  location: string
  logo_url: string
  summary: string
}

interface SkillGroupRow {
  label: string
  items_json: string
}

interface ProjectRow {
  slug: string
  name: string
  year: string
  category: string
  tech_json: string
  tagline: string
  highlight: boolean
  article_slug: string | null
  content: string | null
  demo_url: string | null
  repo_url: string
  pinned_order: number
}

interface ArticleRow {
  slug: string
  title: string
  date: string
  read_time: string
  topic: string
  tags_json: string
  is_new: boolean
  summary: string
  markdown: string
}

function safeParseArray(json: string): string[] {
  try {
    const parsed = JSON.parse(json)
    return Array.isArray(parsed)
      ? parsed.map((item) => String(item).trim()).filter(Boolean)
      : []
  } catch {
    return []
  }
}

function safeParseSkillItems(json: string): SkillItem[] {
  try {
    const parsed = JSON.parse(json)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item) => normalizeSkillItem(item))
      .filter((item): item is SkillItem => Boolean(item))
  } catch {
    return []
  }
}

export function revalidatePortfolioRoutes(
  extraArticleSlugs: string[] = [],
  extraProjectSlugs: string[] = []
) {
  revalidatePath("/", "layout")
  revalidatePath("/")
  revalidatePath("/projects")
  for (const slug of extraArticleSlugs) {
    if (slug) {
      revalidatePath(`/articles/${slug}`)
    }
  }
  for (const slug of extraProjectSlugs) {
    if (slug) {
      revalidatePath(`/projects/${slug}`)
    }
  }
}

export async function getPortfolioProfile(): Promise<PortfolioProfileData> {
  const sql = await getDb()

  const [profileRows, eduRows, expRows, skillRows] = await Promise.all([
    sql`
      SELECT site_name, author_short, full_name, sidebar_blurb,
             greeting, tagline, bio_summary, more_about,
             hero_illustration, hero_illustration_url,
             email, github_url, github_handle, linkedin_url
      FROM profile_settings WHERE id = 1
    `,
    sql`
      SELECT dates, institution, degree, logo_url
      FROM education ORDER BY sort_order ASC, id ASC
    `,
    sql`
      SELECT dates, role, company, location, logo_url, summary
      FROM experience ORDER BY sort_order ASC, id ASC
    `,
    sql`
      SELECT label, items_json
      FROM skill_groups ORDER BY sort_order ASC, id ASC
    `,
  ])

  const row = profileRows[0] as unknown as ProfileRow

  return {
    siteName: row.site_name,
    authorShort: row.author_short,
    fullName: row.full_name,
    sidebarBlurb: row.sidebar_blurb,
    greeting: row.greeting,
    tagline: row.tagline,
    bioSummary: row.bio_summary,
    moreAbout: row.more_about ?? "",
    heroIllustration:
      row.hero_illustration === "crt" || row.hero_illustration === "custom"
        ? row.hero_illustration
        : "moonknight",
    heroIllustrationUrl: row.hero_illustration_url || "",
    email: row.email,
    githubUrl: row.github_url,
    githubHandle: row.github_handle,
    linkedinUrl: row.linkedin_url,
    educationTimeline: (eduRows as unknown as EducationRow[]).map((e) => ({
      dates: e.dates,
      institution: e.institution,
      degree: e.degree,
      logoUrl: e.logo_url || undefined,
    })),
    experienceTimeline: (expRows as unknown as ExperienceRow[]).map((e) => ({
      dates: e.dates,
      role: e.role,
      company: e.company,
      location: e.location || undefined,
      logoUrl: e.logo_url || undefined,
      summary: e.summary,
    })),
    skillGroups: (skillRows as unknown as SkillGroupRow[]).map((g) => ({
      label: g.label,
      items: safeParseSkillItems(g.items_json),
    })),
  }
}

const VALID_CATEGORIES = new Set<ProjectCategory>([
  "Backend",
  "Frontend",
  "Systems",
  "Databases",
])

export async function getProjects(): Promise<GardenProject[]> {
  const sql = await getDb()
  const rows = (await sql`
    SELECT slug, name, year, category, tech_json, tagline,
           highlight, article_slug, content, demo_url, repo_url, pinned_order
    FROM projects ORDER BY sort_order ASC, year DESC, name ASC
  `) as unknown as ProjectRow[]

  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    year: row.year,
    category: VALID_CATEGORIES.has(row.category as ProjectCategory)
      ? (row.category as ProjectCategory)
      : undefined,
    tech: safeParseArray(row.tech_json),
    tagline: row.tagline,
    highlight: Boolean(row.highlight),
    pinnedOrder: Number(row.pinned_order ?? 0),
    articleSlug: row.article_slug ?? undefined,
    content: row.content ?? "",
    demoUrl: row.demo_url ?? undefined,
    repoUrl: row.repo_url,
  }))
}

export async function getProjectBySlug(
  slug: string
): Promise<GardenProject | null> {
  const sql = await getDb()
  const rows = (await sql`
    SELECT slug, name, year, category, tech_json, tagline,
           highlight, article_slug, content, demo_url, repo_url, pinned_order
    FROM projects WHERE slug = ${slug}
  `) as unknown as ProjectRow[]

  const row = rows[0]
  if (!row) {
    return null
  }

  return {
    slug: row.slug,
    name: row.name,
    year: row.year,
    category: VALID_CATEGORIES.has(row.category as ProjectCategory)
      ? (row.category as ProjectCategory)
      : undefined,
    tech: safeParseArray(row.tech_json),
    tagline: row.tagline,
    highlight: Boolean(row.highlight),
    pinnedOrder: Number(row.pinned_order ?? 0),
    articleSlug: row.article_slug ?? undefined,
    content: row.content ?? "",
    demoUrl: row.demo_url ?? undefined,
    repoUrl: row.repo_url,
  }
}

export async function getArticles(): Promise<GardenArticle[]> {
  const sql = await getDb()
  const rows = (await sql`
    SELECT slug, title, date, read_time, topic, tags_json,
           is_new, summary, markdown
    FROM articles ORDER BY sort_order ASC, title ASC
  `) as unknown as ArticleRow[]

  return rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    date: row.date,
    readTime: row.read_time,
    topic: row.topic,
    tags: safeParseArray(row.tags_json),
    isNew: Boolean(row.is_new),
    summary: row.summary,
    markdown: row.markdown,
  }))
}

export async function getArticleBySlug(
  slug: string
): Promise<GardenArticle | null> {
  const sql = await getDb()
  const rows = (await sql`
    SELECT slug, title, date, read_time, topic, tags_json,
           is_new, summary, markdown
    FROM articles WHERE slug = ${slug}
  `) as unknown as ArticleRow[]

  const row = rows[0]
  if (!row) {
    return null
  }

  return {
    slug: row.slug,
    title: row.title,
    date: row.date,
    readTime: row.read_time,
    topic: row.topic,
    tags: safeParseArray(row.tags_json),
    isNew: Boolean(row.is_new),
    summary: row.summary,
    markdown: row.markdown,
  }
}

export async function getPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  const [profile, projects, articles] = await Promise.all([
    getPortfolioProfile(),
    getProjects(),
    getArticles(),
  ])
  return { profile, projects, articles }
}

export async function savePortfolioProfile(
  input: PortfolioProfileData
): Promise<PortfolioProfileData> {
  const sql = await getDb()

  const validEducation = input.educationTimeline.filter(
    (edu) => edu.institution.trim() || edu.degree.trim()
  )
  const validExperience = (input.experienceTimeline ?? []).filter(
    (exp) => exp.role.trim() || exp.company.trim()
  )
  const validSkills = input.skillGroups
    .map((group) => ({
      label: group.label.trim(),
      items: group.items
        .map((item) => normalizeSkillItem(item))
        .filter((item): item is SkillItem => Boolean(item)),
    }))
    .filter((group) => group.label)

  await sql.transaction((txn) => [
    txn`
      UPDATE profile_settings SET
        site_name = ${input.siteName.trim()},
        author_short = ${input.authorShort.trim()},
        full_name = ${input.fullName.trim()},
        sidebar_blurb = ${input.sidebarBlurb.trim()},
        greeting = ${input.greeting.trim()},
        tagline = ${input.tagline.trim()},
        bio_summary = ${input.bioSummary.trim()},
        more_about = ${input.moreAbout},
        hero_illustration = ${input.heroIllustration ?? "moonknight"},
        hero_illustration_url = ${input.heroIllustrationUrl?.trim() ?? ""},
        email = ${input.email.trim()},
        github_url = ${input.githubUrl.trim()},
        github_handle = ${input.githubHandle.trim()},
        linkedin_url = ${input.linkedinUrl.trim()}
      WHERE id = 1
    `,
    txn`DELETE FROM education`,
    ...validEducation.map(
      (edu, index) => txn`
        INSERT INTO education (dates, institution, degree, logo_url, sort_order)
        VALUES (${edu.dates.trim()}, ${edu.institution.trim()}, ${edu.degree.trim()}, ${edu.logoUrl?.trim() ?? ""}, ${index})
      `
    ),
    txn`DELETE FROM experience`,
    ...validExperience.map(
      (exp, index) => txn`
        INSERT INTO experience (dates, role, company, location, logo_url, summary, sort_order)
        VALUES (
          ${exp.dates.trim()},
          ${exp.role.trim()},
          ${exp.company.trim()},
          ${exp.location?.trim() ?? ""},
          ${exp.logoUrl?.trim() ?? ""},
          ${exp.summary.trim()},
          ${index}
        )
      `
    ),
    txn`DELETE FROM skill_groups`,
    ...validSkills.map(
      (group, index) => txn`
        INSERT INTO skill_groups (label, items_json, sort_order)
        VALUES (${group.label}, ${JSON.stringify(group.items)}, ${index})
      `
    ),
  ])

  revalidatePortfolioRoutes()
  return getPortfolioProfile()
}

export async function upsertProject(
  input: GardenProject,
  originalSlug?: string
): Promise<GardenProject[]> {
  const sql = await getDb()
  const nextSlug = slugifyInput(input.slug || input.name)
  if (!nextSlug) {
    throw new Error("Project slug or name is required.")
  }

  const targetArticleSlug = input.articleSlug?.trim() || null
  if (targetArticleSlug) {
    const existingArticle = await sql`
      SELECT slug FROM articles WHERE slug = ${targetArticleSlug}
    `
    if (existingArticle.length === 0) {
      throw new Error(`Linked article "${targetArticleSlug}" does not exist.`)
    }
  }

  const lookupSlug = originalSlug?.trim() || nextSlug
  const existingRows = await sql`
    SELECT sort_order FROM projects WHERE slug = ${lookupSlug}
  `

  const cleanTech = JSON.stringify(
    input.tech.map((t) => t.trim().replace(/^#/, "")).filter(Boolean)
  )
  const cleanContent = typeof input.content === "string" ? input.content : ""

  if (existingRows.length > 0) {
    if (lookupSlug !== nextSlug) {
      const conflict = await sql`
        SELECT slug FROM projects WHERE slug = ${nextSlug}
      `
      if (conflict.length > 0) {
        throw new Error(`A project with slug "${nextSlug}" already exists.`)
      }
    }

    await sql`
      UPDATE projects SET
        slug = ${nextSlug},
        name = ${input.name.trim()},
        year = ${input.year.trim()},
        category = ${input.category ?? "Backend"},
        tech_json = ${cleanTech},
        tagline = ${input.tagline.trim()},
        highlight = ${Boolean(input.highlight)},
        article_slug = ${targetArticleSlug},
        content = ${cleanContent},
        demo_url = ${input.demoUrl?.trim() || null},
        repo_url = ${input.repoUrl.trim()}
      WHERE slug = ${lookupSlug}
    `
  } else {
    const conflict = await sql`
      SELECT slug FROM projects WHERE slug = ${nextSlug}
    `
    if (conflict.length > 0) {
      throw new Error(`A project with slug "${nextSlug}" already exists.`)
    }

    const minOrderRows = (await sql`
      SELECT COALESCE(MIN(sort_order), 0) AS min_order FROM projects
    `) as Array<{ min_order: number }>

    const nextOrder = Number(minOrderRows[0]?.min_order ?? 0) - 1

    await sql`
      INSERT INTO projects (
        slug, name, year, category, tech_json, tagline,
        highlight, article_slug, content, demo_url, repo_url, sort_order
      ) VALUES (
        ${nextSlug},
        ${input.name.trim()},
        ${input.year.trim()},
        ${input.category ?? "Backend"},
        ${cleanTech},
        ${input.tagline.trim()},
        ${Boolean(input.highlight)},
        ${targetArticleSlug},
        ${cleanContent},
        ${input.demoUrl?.trim() || null},
        ${input.repoUrl.trim()},
        ${nextOrder}
      )
    `
  }

  revalidatePortfolioRoutes(
    targetArticleSlug ? [targetArticleSlug] : [],
    [nextSlug, ...(originalSlug ? [originalSlug] : [])]
  )
  return getProjects()
}

export interface ProjectWriteupInput {
  enabled: boolean
  slug?: string
  title: string
  date: string
  readTime: string
  topic: string
  tags: string[]
  isNew?: boolean
  summary: string
  markdown: string
}

export async function saveProjectWithArticle(params: {
  project: GardenProject
  originalSlug?: string
  writeup?: ProjectWriteupInput
  originalArticleSlug?: string
  removeWriteup?: boolean
}): Promise<{ projects: GardenProject[]; articles: GardenArticle[] }> {
  const { project, originalSlug, writeup, originalArticleSlug, removeWriteup } =
    params
  const sql = await getDb()

  if (writeup) {
    if (writeup.enabled) {
      const targetWriteupSlug = slugifyInput(
        writeup.slug || project.articleSlug || project.slug || project.name
      )
      if (!targetWriteupSlug) {
        throw new Error("Writeup slug or title is required.")
      }
      await upsertArticle(
        {
          slug: targetWriteupSlug,
          title: writeup.title.trim() || project.name.trim(),
          date: writeup.date.trim() || new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          readTime: writeup.readTime.trim() || "5 min read",
          topic: writeup.topic.trim() || project.category || "Project",
          tags: writeup.tags,
          isNew: Boolean(writeup.isNew),
          summary: writeup.summary.trim() || project.tagline.trim(),
          markdown: writeup.markdown,
        },
        originalArticleSlug
      )
      await upsertProject(
        { ...project, articleSlug: targetWriteupSlug },
        originalSlug
      )
    } else {
      await upsertProject({ ...project, articleSlug: undefined }, originalSlug)
      if (removeWriteup && originalArticleSlug) {
        const refs = await sql`
          SELECT slug FROM projects WHERE article_slug = ${originalArticleSlug}
        `
        if (refs.length === 0) {
          await sql`DELETE FROM articles WHERE slug = ${originalArticleSlug}`
          revalidatePortfolioRoutes([originalArticleSlug])
        }
      }
    }
  } else {
    await upsertProject(project, originalSlug)
  }

  const [projects, articles] = await Promise.all([getProjects(), getArticles()])
  return { projects, articles }
}

export async function deleteProject(
  slug: string,
  removeLinkedWriteup = false
): Promise<{ projects: GardenProject[]; articles: GardenArticle[] }> {
  const sql = await getDb()
  const existing = (await sql`
    SELECT article_slug FROM projects WHERE slug = ${slug}
  `) as Array<{ article_slug: string | null }>
  const linkedSlug = existing[0]?.article_slug

  await sql`DELETE FROM projects WHERE slug = ${slug}`

  if (removeLinkedWriteup && linkedSlug) {
    const stillUsed = await sql`
      SELECT slug FROM projects WHERE article_slug = ${linkedSlug}
    `
    if (stillUsed.length === 0) {
      await sql`DELETE FROM articles WHERE slug = ${linkedSlug}`
      revalidatePortfolioRoutes([linkedSlug])
    }
  }

  revalidatePortfolioRoutes()
  const [projects, articles] = await Promise.all([getProjects(), getArticles()])
  return { projects, articles }
}

export async function toggleProjectPin(
  slug: string,
  highlight: boolean
): Promise<GardenProject[]> {
  const sql = await getDb()
  if (highlight) {
    const maxRows = (await sql`
      SELECT COALESCE(MAX(pinned_order), -1) AS max_order
      FROM projects WHERE highlight = TRUE
    `) as Array<{ max_order: number }>
    const nextPinnedOrder = Number(maxRows[0]?.max_order ?? -1) + 1
    await sql`
      UPDATE projects
      SET highlight = TRUE, pinned_order = ${nextPinnedOrder}
      WHERE slug = ${slug}
    `
  } else {
    await sql`
      UPDATE projects SET highlight = FALSE WHERE slug = ${slug}
    `
  }
  revalidatePortfolioRoutes([], [slug])
  return getProjects()
}

export async function reorderPinnedProjects(
  slugs: string[]
): Promise<GardenProject[]> {
  const sql = await getDb()
  await sql.transaction((txn) =>
    slugs.map(
      (slug, index) => txn`
        UPDATE projects SET pinned_order = ${index} WHERE slug = ${slug}
      `
    )
  )
  revalidatePortfolioRoutes([], slugs)
  return getProjects()
}

export async function reorderProjects(slugs: string[]): Promise<GardenProject[]> {
  const sql = await getDb()
  await sql.transaction((txn) =>
    slugs.map(
      (slug, index) => txn`
        UPDATE projects SET sort_order = ${index} WHERE slug = ${slug}
      `
    )
  )
  revalidatePortfolioRoutes()
  return getProjects()
}

export async function upsertArticle(
  input: GardenArticle,
  originalSlug?: string
): Promise<GardenArticle[]> {
  const sql = await getDb()
  const nextSlug = slugifyInput(input.slug || input.title)
  if (!nextSlug) {
    throw new Error("Article slug or title is required.")
  }

  const lookupSlug = originalSlug?.trim() || nextSlug
  const existingRows = await sql`
    SELECT sort_order FROM articles WHERE slug = ${lookupSlug}
  `

  const cleanTags = JSON.stringify(
    input.tags.map((t) => t.trim()).filter(Boolean)
  )

  if (existingRows.length > 0) {
    if (lookupSlug !== nextSlug) {
      const conflict = await sql`
        SELECT slug FROM articles WHERE slug = ${nextSlug}
      `
      if (conflict.length > 0) {
        throw new Error(`An article with slug "${nextSlug}" already exists.`)
      }
    }

    await sql.transaction((txn) => [
      txn`
        UPDATE articles SET
          slug = ${nextSlug},
          title = ${input.title.trim()},
          date = ${input.date.trim()},
          read_time = ${input.readTime.trim()},
          topic = ${input.topic.trim()},
          tags_json = ${cleanTags},
          is_new = ${Boolean(input.isNew)},
          summary = ${input.summary.trim()},
          markdown = ${input.markdown}
        WHERE slug = ${lookupSlug}
      `,
      ...(lookupSlug !== nextSlug
        ? [
            txn`
              UPDATE projects SET article_slug = ${nextSlug}
              WHERE article_slug = ${lookupSlug}
            `,
          ]
        : []),
    ])
  } else {
    const conflict = await sql`
      SELECT slug FROM articles WHERE slug = ${nextSlug}
    `
    if (conflict.length > 0) {
      throw new Error(`An article with slug "${nextSlug}" already exists.`)
    }

    const minOrderRows = (await sql`
      SELECT COALESCE(MIN(sort_order), 0) AS min_order FROM articles
    `) as Array<{ min_order: number }>

    const nextOrder = Number(minOrderRows[0]?.min_order ?? 0) - 1

    await sql`
      INSERT INTO articles (
        slug, title, date, read_time, topic, tags_json,
        is_new, summary, markdown, sort_order
      ) VALUES (
        ${nextSlug},
        ${input.title.trim()},
        ${input.date.trim()},
        ${input.readTime.trim()},
        ${input.topic.trim()},
        ${cleanTags},
        ${Boolean(input.isNew)},
        ${input.summary.trim()},
        ${input.markdown},
        ${nextOrder}
      )
    `
  }

  revalidatePortfolioRoutes([nextSlug, ...(originalSlug ? [originalSlug] : [])])
  return getArticles()
}

export async function deleteArticle(slug: string): Promise<{
  articles: GardenArticle[]
  projects: GardenProject[]
}> {
  const sql = await getDb()
  await sql.transaction((txn) => [
    txn`UPDATE projects SET article_slug = NULL WHERE article_slug = ${slug}`,
    txn`DELETE FROM articles WHERE slug = ${slug}`,
  ])
  revalidatePortfolioRoutes([slug])
  const [articles, projects] = await Promise.all([
    getArticles(),
    getProjects(),
  ])
  return { articles, projects }
}
