import fs from "node:fs"
import crypto from "node:crypto"
import { neon } from "@neondatabase/serverless"

function loadEnvLocal() {
  if (process.env.DATABASE_URL || !fs.existsSync(".env.local")) return
  const env = fs.readFileSync(".env.local", "utf8")
  for (const line of env.split(/\r?\n/)) {
    const match = line.match(/^([^#=]+)=(.*)$/)
    if (match) {
      process.env[match[1].trim()] = match[2]
        .trim()
        .replace(/^["']|["']$/g, "")
    }
  }
}

loadEnvLocal()

const databaseUrl = process.env.DATABASE_URL?.trim()
if (!databaseUrl) {
  console.error("DATABASE_URL is not set.")
  process.exit(1)
}

const sql = neon(databaseUrl)

async function main() {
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

  console.log("Database schema verified.")
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
