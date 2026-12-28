import crypto from "node:crypto"
import { neon, type NeonQueryFunction } from "@neondatabase/serverless"

import {
  GARDEN_PROFILE,
  LATEST_POSTS,
  OPEN_PROJECTS,
} from "@/data/garden"
import { normalizeSkillItem } from "@/lib/devicons"

export type NeonSql = NeonQueryFunction<false, false>

const globalForDb = globalThis as unknown as {
  __portfolioNeonSql?: NeonSql
  __portfolioNeonInitPromise?: Promise<void>
}

export function getSql(): NeonSql {
  if (!globalForDb.__portfolioNeonSql) {
    const databaseUrl = process.env.DATABASE_URL?.trim()
    if (!databaseUrl) {
      throw new Error(
        "DATABASE_URL environment variable is not set. Add your Neon PostgreSQL URL to .env.local."
      )
    }
    globalForDb.__portfolioNeonSql = neon(databaseUrl)
  }
  return globalForDb.__portfolioNeonSql
}

async function runSchemaAndSeed(sql: NeonSql): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS admin_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT,
      session_secret TEXT NOT NULL
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS login_attempts (
      ip TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL,
      window_start TIMESTAMPTZ NOT NULL
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS profile_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      site_name TEXT NOT NULL,
      author_short TEXT NOT NULL,
      full_name TEXT NOT NULL,
      sidebar_blurb TEXT NOT NULL,
      greeting TEXT NOT NULL,
      tagline TEXT NOT NULL,
      bio_summary TEXT NOT NULL,
      more_about TEXT NOT NULL DEFAULT '',
      more_about_seeded BOOLEAN NOT NULL DEFAULT FALSE,
      hero_illustration TEXT NOT NULL DEFAULT 'moonknight',
      hero_illustration_url TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL,
      github_url TEXT NOT NULL,
      github_handle TEXT NOT NULL,
      linkedin_url TEXT NOT NULL,
      experience_seeded BOOLEAN NOT NULL DEFAULT FALSE,
      cleanup_v2_done BOOLEAN NOT NULL DEFAULT FALSE
    )
  `

  await sql`
    ALTER TABLE profile_settings
    ADD COLUMN IF NOT EXISTS experience_seeded BOOLEAN NOT NULL DEFAULT FALSE
  `

  await sql`
    ALTER TABLE profile_settings
    ADD COLUMN IF NOT EXISTS cleanup_v2_done BOOLEAN NOT NULL DEFAULT FALSE
  `

  await sql`
    ALTER TABLE profile_settings
    ADD COLUMN IF NOT EXISTS more_about TEXT NOT NULL DEFAULT ''
  `

  await sql`
    ALTER TABLE profile_settings
    ADD COLUMN IF NOT EXISTS more_about_seeded BOOLEAN NOT NULL DEFAULT FALSE
  `

  await sql`
    ALTER TABLE profile_settings
    ADD COLUMN IF NOT EXISTS hero_illustration TEXT NOT NULL DEFAULT 'moonknight'
  `

  await sql`
    ALTER TABLE profile_settings
    ADD COLUMN IF NOT EXISTS hero_illustration_url TEXT NOT NULL DEFAULT ''
  `

  await sql`
    CREATE TABLE IF NOT EXISTS experience (
      id SERIAL PRIMARY KEY,
      dates TEXT NOT NULL,
      role TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      logo_url TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    )
  `

  await sql`
    ALTER TABLE experience
    ADD COLUMN IF NOT EXISTS logo_url TEXT NOT NULL DEFAULT ''
  `

  await sql`
    CREATE TABLE IF NOT EXISTS education (
      id SERIAL PRIMARY KEY,
      dates TEXT NOT NULL,
      institution TEXT NOT NULL,
      degree TEXT NOT NULL,
      logo_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    )
  `

  await sql`
    ALTER TABLE education
    ADD COLUMN IF NOT EXISTS logo_url TEXT NOT NULL DEFAULT ''
  `

  await sql`
    CREATE TABLE IF NOT EXISTS skill_groups (
      id SERIAL PRIMARY KEY,
      label TEXT NOT NULL,
      items_json TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS articles (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      read_time TEXT NOT NULL,
      topic TEXT NOT NULL,
      tags_json TEXT NOT NULL,
      is_new BOOLEAN NOT NULL DEFAULT FALSE,
      summary TEXT NOT NULL,
      markdown TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS projects (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      year TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT '',
      tech_json TEXT NOT NULL,
      tagline TEXT NOT NULL,
      highlight BOOLEAN NOT NULL DEFAULT TRUE,
      article_slug TEXT,
      content TEXT NOT NULL DEFAULT '',
      demo_url TEXT,
      repo_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      pinned_order INTEGER NOT NULL DEFAULT 0
    )
  `

  // Unused column kept for existing data; inserts no longer provide it
  await sql`
    ALTER TABLE projects ALTER COLUMN category SET DEFAULT ''
  `
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS content TEXT NOT NULL DEFAULT ''
  `

  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS pinned_order INTEGER
  `

  await sql`
    UPDATE projects
    SET pinned_order = sort_order
    WHERE pinned_order IS NULL
  `

  await sql`
    ALTER TABLE projects
    ALTER COLUMN pinned_order SET DEFAULT 0
  `

  await sql`
    CREATE TABLE IF NOT EXISTS daily_songs (
      id SERIAL PRIMARY KEY,
      song_date TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      artist TEXT NOT NULL DEFAULT '',
      url TEXT NOT NULL,
      thumbnail_url TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS resume_file (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      source_type TEXT NOT NULL DEFAULT 'upload',
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL DEFAULT 'application/pdf',
      size_bytes INTEGER NOT NULL DEFAULT 0,
      content_base64 TEXT NOT NULL DEFAULT '',
      external_url TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  const generatedSecret = crypto.randomBytes(32).toString("hex")
  await sql`
    INSERT INTO admin_config (id, password_hash, session_secret)
    VALUES (1, NULL, ${generatedSecret})
    ON CONFLICT (id) DO NOTHING
  `

  const existingProfile = (await sql`
    SELECT id, experience_seeded, cleanup_v2_done, more_about_seeded FROM profile_settings WHERE id = 1
  `) as Array<{
    id: number
    experience_seeded: boolean
    cleanup_v2_done: boolean
    more_about_seeded: boolean
  }>

  if (existingProfile.length > 0) {
    if (!existingProfile[0]?.more_about_seeded) {
      await sql`
        UPDATE profile_settings
        SET more_about = CASE WHEN TRIM(more_about) = '' THEN ${GARDEN_PROFILE.moreAbout} ELSE more_about END,
            more_about_seeded = TRUE
        WHERE id = 1
      `
    }
    if (!existingProfile[0]?.experience_seeded) {
      const existingExperience = await sql`
        SELECT id FROM experience LIMIT 1
      `
      await sql.transaction((txn) => [
        ...(existingExperience.length === 0
          ? GARDEN_PROFILE.experienceTimeline.map(
              (exp, index) => txn`
                INSERT INTO experience (dates, role, company, location, logo_url, summary, sort_order)
                VALUES (
                  ${exp.dates},
                  ${exp.role},
                  ${exp.company},
                  ${exp.location ?? ""},
                  ${exp.logoUrl ?? ""},
                  ${exp.summary},
                  ${index}
                )
              `
            )
          : []),
        txn`
          UPDATE profile_settings SET experience_seeded = TRUE WHERE id = 1
        `,
      ])
    }

    if (!existingProfile[0]?.cleanup_v2_done) {
      // Backfill project content from linked articles once
      await sql`
        UPDATE projects p
        SET content = a.markdown
        FROM articles a
        WHERE p.article_slug = a.slug
          AND (p.content IS NULL OR TRIM(p.content) = '')
      `

      // Remove Foundations group once
      await sql`
        DELETE FROM skill_groups
        WHERE LOWER(TRIM(label)) IN ('foundations', 'foundation')
      `

      // Convert legacy plain string skill items to { name, icon }
      const skillGroupRows = (await sql`
        SELECT id, items_json FROM skill_groups
      `) as Array<{ id: number; items_json: string }>

      const skillUpdates = skillGroupRows
        .map((row) => {
          try {
            const parsed = JSON.parse(row.items_json)
            if (!Array.isArray(parsed)) return null
            const normalized = parsed
              .map((entry) => normalizeSkillItem(entry))
              .filter(Boolean)
            return sql`
              UPDATE skill_groups
              SET items_json = ${JSON.stringify(normalized)}
              WHERE id = ${row.id}
            `
          } catch {
            return null
          }
        })
        .filter(Boolean)

      if (skillUpdates.length > 0) {
        await Promise.all(skillUpdates)
      }

      // Convert old demo experience plain paragraphs into bullet points
      await sql`
        UPDATE experience
        SET summary = '- Built Spring Boot REST APIs and idempotent PostgreSQL job workers.\n- Reduced tenant lookup p95 latency with composite indexing.'
        WHERE role = 'Backend Engineering Intern (Demo)'
          AND summary NOT LIKE '-%'
      `
      await sql`
        UPDATE experience
        SET summary = '- Shipped TypeScript and React internal dashboards.\n- Containerized microservices with Docker and GitHub Actions CI.'
        WHERE role = 'Full-Stack Developer Trainee (Demo)'
          AND summary NOT LIKE '-%'
      `

      await sql`
        UPDATE profile_settings SET cleanup_v2_done = TRUE WHERE id = 1
      `
    }
    return
  }

  await sql.transaction((txn) => [
    txn`
      INSERT INTO profile_settings (
        id, site_name, author_short, full_name, sidebar_blurb,
        greeting, tagline, bio_summary, more_about, more_about_seeded,
        email, github_url, github_handle, linkedin_url,
        experience_seeded, cleanup_v2_done
      ) VALUES (
        1,
        ${GARDEN_PROFILE.siteName},
        ${GARDEN_PROFILE.authorShort},
        ${GARDEN_PROFILE.fullName},
        ${GARDEN_PROFILE.sidebarBlurb},
        ${GARDEN_PROFILE.greeting},
        ${GARDEN_PROFILE.tagline},
        ${GARDEN_PROFILE.bioSummary},
        ${GARDEN_PROFILE.moreAbout},
        TRUE,
        ${GARDEN_PROFILE.email},
        ${GARDEN_PROFILE.githubUrl},
        ${GARDEN_PROFILE.githubHandle},
        ${GARDEN_PROFILE.linkedinUrl},
        TRUE,
        TRUE
      )
      ON CONFLICT (id) DO NOTHING
    `,
    ...GARDEN_PROFILE.experienceTimeline.map(
      (exp, index) => txn`
        INSERT INTO experience (dates, role, company, location, logo_url, summary, sort_order)
        VALUES (
          ${exp.dates},
          ${exp.role},
          ${exp.company},
          ${exp.location ?? ""},
          ${exp.logoUrl ?? ""},
          ${exp.summary},
          ${index}
        )
      `
    ),
    ...GARDEN_PROFILE.educationTimeline.map(
      (edu, index) => txn`
        INSERT INTO education (dates, institution, degree, sort_order)
        VALUES (${edu.dates}, ${edu.institution}, ${edu.degree}, ${index})
      `
    ),
    ...GARDEN_PROFILE.skillGroups.map(
      (group, index) => txn`
        INSERT INTO skill_groups (label, items_json, sort_order)
        VALUES (${group.label}, ${JSON.stringify(group.items)}, ${index})
      `
    ),
    ...LATEST_POSTS.map(
      (article, index) => txn`
        INSERT INTO articles (
          slug, title, date, read_time, topic, tags_json,
          is_new, summary, markdown, sort_order
        ) VALUES (
          ${article.slug},
          ${article.title},
          ${article.date},
          ${article.readTime},
          ${article.topic},
          ${JSON.stringify(article.tags)},
          ${Boolean(article.isNew)},
          ${article.summary},
          ${article.markdown},
          ${index}
        )
        ON CONFLICT (slug) DO NOTHING
      `
    ),
    ...OPEN_PROJECTS.map(
      (project, index) => txn`
        INSERT INTO projects (
          slug, name, year, tech_json, tagline,
          highlight, content, demo_url, repo_url, sort_order, pinned_order
        ) VALUES (
          ${project.slug},
          ${project.name},
          ${project.year},
          ${JSON.stringify(project.tech)},
          ${project.tagline},
          ${Boolean(project.highlight)},
          ${project.content ?? ""},
          ${project.demoUrl ?? null},
          ${project.repoUrl},
          ${index},
          ${index}
        )
        ON CONFLICT (slug) DO NOTHING
      `
    ),
  ])
}

export async function getDb(): Promise<NeonSql> {
  const sql = getSql()
  if (!globalForDb.__portfolioNeonInitPromise) {
    globalForDb.__portfolioNeonInitPromise = runSchemaAndSeed(sql).catch(
      (err) => {
        globalForDb.__portfolioNeonInitPromise = undefined
        throw err
      }
    )
  }
  await globalForDb.__portfolioNeonInitPromise
  return sql
}
