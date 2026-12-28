import type { SkillItem } from "@/lib/devicons"

export type AccentColorId = "yellow" | "green" | "pink" | "lavender" | "blue"

export interface GardenArticle {
  slug: string
  title: string
  date: string
  readTime: string
  topic: string
  tags: string[]
  isNew?: boolean
  summary: string
  markdown: string
}

export interface GardenShelf {
  id: string
  title: string
  count: number
  description: string
  postSlug: string
  kind: "systems" | "motion" | "database" | "queues"
}

export interface GardenSeries {
  slug: string
  title: string
  description: string
  postSlug: string
  kind: "systems" | "motion" | "database" | "design"
}


export interface GardenProject {
  slug: string
  name: string
  year: string
  tech: string[]
  tagline: string
  highlight: boolean
  pinnedOrder?: number
  content: string
  demoUrl?: string
  repoUrl: string
}

export interface EducationEntry {
  dates: string
  institution: string
  degree: string
  logoUrl?: string
}

export interface ExperienceEntry {
  dates: string
  role: string
  company: string
  location?: string
  logoUrl?: string
  summary: string
}

export interface SkillGroup {
  label: string
  items: SkillItem[]
}

export const ACCENT_SWATCHES: Array<{
  id: AccentColorId
  label: string
  lightHex: string
  darkHex: string
}> = [
  { id: "yellow", label: "Ochre", lightHex: "#b84b26", darkHex: "#e5a95c" },
  { id: "green", label: "Emerald", lightHex: "#0f7b5f", darkHex: "#4fd1a5" },
  { id: "pink", label: "Crimson", lightHex: "#c1295c", darkHex: "#fb7185" },
  { id: "lavender", label: "Iris", lightHex: "#6342d8", darkHex: "#b794f6" },
  { id: "blue", label: "Cobalt", lightHex: "#1d5fe0", darkHex: "#6cb2ff" },
]

export const GARDEN_PROFILE = {
  siteName: "bharath.dev",
  authorShort: "Bharath",
  fullName: "Bharath",
  sidebarBlurb:
    "CS (AI & ML ’27) undergrad building web apps and backend systems.",
  greeting: "Hey, I’m Bharath!",
  tagline: "CS (AI & ML) undergrad · Class of 2027.",
  bioSummary:
    "I enjoy building backend APIs and clean web apps with Java, Spring Boot, and React — and learning how reliable software works under the hood.",
  moreAbout:
    "I started learning programming out of curiosity about how websites and backend services talk to each other. Over time, that curiosity grew into a focus on **software architecture**, **databases**, and crafting interfaces that feel calm and fast.\n\nOutside of coursework and side projects, I enjoy exploring open-source tooling, reading engineering writeups on distributed systems, and refining my developer workflow on Linux.",
  heroIllustration: "moonknight" as "moonknight" | "crt" | "custom",
  heroIllustrationUrl: "",
  email: "abharath263@gmail.com",
  githubUrl: "https://github.com/bharathandukuri",
  githubHandle: "github.com/bharathandukuri",
  linkedinUrl: "https://www.linkedin.com/in/jaya-nagasai-bharath-andukuri/",
  rssUrl: "#writing",
  educationTimeline: [
    {
      dates: "2023 – 2027",
      institution: "Ramachandra College of Engineering, Eluru",
      degree:
        "B.Tech. in Computer Science and Engineering (AI & Machine Learning)",
    },
    {
      dates: "2021 – 2023",
      institution: "Sri Chaitanya Junior College, Vijayawada",
      degree: "Intermediate (MPC)",
    },
    {
      dates: "2020 – 2021",
      institution: "Z. P. High School, Veeravalli",
      degree: "Secondary School (Class X)",
    },
  ] as EducationEntry[],
  experienceTimeline: [
    {
      dates: "May 2026 – Jul 2026",
      role: "Backend Engineering Intern (Demo)",
      company: "CloudScale Labs",
      location: "Remote",
      summary:
        "- Built Spring Boot REST APIs and idempotent PostgreSQL job workers.\n- Reduced tenant lookup p95 latency with composite indexing.",
    },
    {
      dates: "Dec 2025 – Feb 2026",
      role: "Full-Stack Developer Trainee (Demo)",
      company: "Campus Builders Collective",
      location: "Hybrid",
      summary:
        "- Shipped TypeScript and React internal dashboards.\n- Containerized microservices with Docker and GitHub Actions CI.",
    },
  ] as ExperienceEntry[],
  skillGroups: [
    {
      label: "Languages",
      items: [
        { name: "Java", icon: "java/java-original.svg" },
        { name: "TypeScript", icon: "typescript/typescript-original.svg" },
        { name: "JavaScript", icon: "javascript/javascript-original.svg" },
        { name: "Python", icon: "python/python-original.svg" },
        { name: "Bash", icon: "bash/bash-original.svg" },
        { name: "HTML", icon: "html5/html5-original.svg" },
        { name: "CSS", icon: "css3/css3-original.svg" },
      ],
    },
    {
      label: "Backend & Web",
      items: [
        { name: "Spring Boot", icon: "spring/spring-original.svg" },
        { name: "React", icon: "react/react-original.svg" },
        { name: "Node.js", icon: "nodejs/nodejs-original.svg" },
        { name: "REST APIs", icon: "swagger/swagger-original.svg" },
        { name: "Tailwind CSS", icon: "tailwindcss/tailwindcss-original.svg" },
      ],
    },
    {
      label: "Databases",
      items: [
        { name: "PostgreSQL", icon: "postgresql/postgresql-original.svg" },
        { name: "MySQL", icon: "mysql/mysql-original.svg" },
        { name: "MongoDB", icon: "mongodb/mongodb-original.svg" },
      ],
    },
    {
      label: "AI / ML",
      items: [
        { name: "NumPy", icon: "numpy/numpy-original.svg" },
        { name: "Pandas", icon: "pandas/pandas-original.svg" },
        { name: "PyTorch", icon: "pytorch/pytorch-original.svg" },
      ],
    },
    {
      label: "Cloud & Tools",
      items: [
        {
          name: "AWS",
          icon: "amazonwebservices/amazonwebservices-original-wordmark.svg",
        },
        { name: "Docker", icon: "docker/docker-original.svg" },
        { name: "Linux", icon: "linux/linux-original.svg" },
        { name: "Git", icon: "git/git-original.svg" },
        { name: "GitHub", icon: "github/github-original.svg" },
        { name: "VS Code", icon: "vscode/vscode-original.svg" },
      ],
    },
  ] as SkillGroup[],
} as const

export const LATEST_POSTS: GardenArticle[] = [
  {
    slug: "spring-boot-outbox",
    title: "Transactional Outbox Pattern with Spring Boot & PostgreSQL",
    date: "Feb 12, 2026",
    readTime: "6 min read",
    topic: "Backend",
    tags: ["java", "spring-boot", "postgresql"],
    isNew: true,
    summary:
      "Guaranteeing reliable event publishing alongside ACID database transactions without distributed two-phase commits.",
    markdown: `> [!IMPORTANT]
> Never publish broker messages synchronously inside a database transaction — if the broker stalls or fails after DB commit, downstream consumers silently drift out of sync.

## Architecture Flow

Instead of updating a table and immediately pushing to a message queue, persist the domain change and an **outbox event** inside the same PostgreSQL transaction:

\`\`\`mermaid
flowchart LR
  A["Spring Boot API"] -->|"1. BEGIN TX"| B[("PostgreSQL Orders + Outbox")]
  B -->|"2. Poll SKIP LOCKED"| C["Relay Worker"]
  C -->|"3. Publish"| D["Event Broker"]
  D -->|"4. ACK -> Mark Sent"| B
\`\`\`

## Non-Blocking Relay Query

Using \`FOR UPDATE SKIP LOCKED\` lets multiple stateless worker replicas drain outbox rows concurrently without stepping on each other:

\`\`\`java
@Transactional
public List<OutboxEvent> claimPendingBatch(int batchSize) {
    return jdbcTemplate.query("""
        SELECT id, aggregate_id, payload
        FROM outbox_events
        WHERE published_at IS NULL
        ORDER BY created_at ASC
        LIMIT ?
        FOR UPDATE SKIP LOCKED
        """,
        outboxRowMapper,
        batchSize
    );
}
\`\`\`

## Delivery & Backlog Bound

Little's Law models steady-state relay queue depth under peak ingress $\\lambda$ and average worker publish latency $W$:

$$L = \\lambda \\cdot W$$

## Production Readiness Checklist

- [x] Composite index on \`(published_at, created_at)\` for instant relay polling
- [x] Idempotency keys attached to every emitted message
- [ ] Partition archival job for outbox rows older than 14 days
`,
  },
  {
    slug: "lock-free-wal-rust",
    title: "Designing a Lock-Free Write-Ahead Log",
    date: "Jan 18, 2026",
    readTime: "7 min read",
    topic: "Systems",
    tags: ["rust", "storage", "systems"],
    isNew: true,
    summary:
      "How aligned ring buffers and batched fsync commits cut p99 write spikes by 4x without coarse mutex contention.",
    markdown: `> [!NOTE]
> Under bursty concurrent writes, a global file lock forces producer threads to wait on disk jitter instead of preparing framed records in memory.

## Separating Reservation from Flushing

Producers atomically claim sequence offsets using wait-free compare/fetch operations while a dedicated flusher drains ready frames in aligned batches:

\`\`\`rust
pub fn reserve_slot(&self) -> Option<usize> {
    let seq = self.head.fetch_add(1, Ordering::AcqRel);
    let tail = self.tail.load(Ordering::Acquire);
    if seq.saturating_sub(tail) >= CAPACITY {
        return None;
    }
    Some(seq & (CAPACITY - 1))
}
\`\`\`

## Write Pipeline

\`\`\`mermaid
sequenceDiagram
  participant P as Producer Thread
  participant R as Aligned Ring Buffer
  participant W as Group-Commit Flusher
  P->>R: Atomic slot reserve (AcqRel)
  P->>R: Copy CRC32-framed record
  W->>R: Drain committed contiguous window
  W->>W: Single batched fdatasync()
\`\`\`

## Group Commit Amortized Cost

With batch size $B$ records per \`fdatasync\` latency $T_{\\text{sync}}$, effective per-write sync overhead drops linearly:

$$T_{\\text{amortized}} = \\frac{T_{\\text{sync}}}{B}$$

- [x] Power-of-two capacity bitmasking (\`seq & (CAPACITY - 1)\`)
- [x] Per-record CRC32 checksum verification on recovery
- [ ] Segment compaction background thread
`,
  },
  {
    slug: "lenis-gsap-physics",
    title: "Smooth Scroll Choreography with Lenis & GSAP",
    date: "Dec 04, 2025",
    readTime: "5 min read",
    topic: "Motion",
    tags: ["gsap", "lenis", "motion"],
    summary:
      "Keeping animations crisp at 120Hz without React re-renders by syncing Lenis wheel inertia to GSAP's ticker.",
    markdown: `> [!TIP]
> Avoid triggering React \`setState\` inside scroll handlers — drive transforms directly inside \`gsap.ticker\` for flat 120Hz frame times.

## Single Frame Loop Integration

Wiring Lenis directly into GSAP's RAF ticker ensures scrubbed \`ScrollTrigger\` timelines always read the exact interpolated scroll offset on every tick:

\`\`\`typescript
lenis.on("scroll", ScrollTrigger.update)

gsap.ticker.add((time) => {
  lenis.raf(time * 1000)
})

gsap.ticker.lagSmoothing(0)
\`\`\`

## Layout Readiness Checklist

- [x] Wrap all scroll animations inside \`useGSAP()\`
- [x] Guard animations with \`prefers-reduced-motion: reduce\`
- [x] Refresh \`ScrollTrigger\` after client route navigation
`,
  },
  {
    slug: "postgres-zero-downtime",
    title: "Zero-Downtime Schema Migrations in PostgreSQL",
    date: "Oct 19, 2025",
    readTime: "6 min read",
    topic: "Databases",
    tags: ["postgres", "sql", "migrations"],
    summary:
      "Practical patterns for adding NOT NULL constraints, backfill batches, and concurrent indexes on live tables.",
    markdown: `> [!WARNING]
> An unguarded \`ALTER TABLE ... ADD CONSTRAINT\` takes an \`ACCESS EXCLUSIVE\` lock and blocks every \`SELECT\`, \`INSERT\`, and \`UPDATE\` behind it in the lock queue.

## Two-Phase Constraint Pattern

Register the check metadata instantaneously with \`NOT VALID\`, then run \`VALIDATE CONSTRAINT\` under a lighter lock that permits concurrent reads and writes:

\`\`\`sql
SET lock_timeout = '2s';

ALTER TABLE orders
  ADD CONSTRAINT orders_user_id_nn CHECK (user_id IS NOT NULL) NOT VALID;

ALTER TABLE orders
  VALIDATE CONSTRAINT orders_user_id_nn;
\`\`\`

## Safe vs Unsafe Lock Matrix

| Migration Operation | Lock Held | Safe Online? |
| :--- | :--- | :--- |
| \`CREATE INDEX CONCURRENTLY\` | \`SHARE UPDATE EXCLUSIVE\` | Yes |
| \`ADD COLUMN ... DEFAULT const\` (PG 11+) | Metadata-only \`ACCESS EXCLUSIVE\` | Yes (with \`lock_timeout\`) |
| \`ADD CONSTRAINT ... NOT VALID\` | Brief \`SHARE ROW EXCLUSIVE\` | Yes |
| \`ALTER COLUMN TYPE\` rewrite | Long \`ACCESS EXCLUSIVE\` | No — expand/contract |
`,
  },
  {
    slug: "keyboard-first-ui",
    title: "Notes on Building Calm, Keyboard-First Web UIs",
    date: "Aug 11, 2025",
    readTime: "4 min read",
    topic: "Design",
    tags: ["react", "typescript", "tailwind"],
    summary:
      "Predictable focus rings, instant ⌘K navigation, and clean typography go further than heavy visual clutter.",
    markdown: `## Restraint Scales Better Than Chrome

Readers care most about scan speed, high-contrast legibility, and predictable keyboard focus paths.

\`\`\`tsx
useEffect(() => {
  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault()
      setSearchOpen((prev) => !prev)
    }
  }
  window.addEventListener("keydown", onKeyDown)
  return () => window.removeEventListener("keydown", onKeyDown)
}, [])
\`\`\`

- [x] Visible focus rings using accessible contrast tokens
- [x] Global \`⌘K\` / \`Ctrl+K\` command palette
- [x] Consistent dark & light studio surfaces
`,
  },
  {
    slug: "queue-backpressure",
    title: "Taming Worker Pool Backpressure with Redis Streams",
    date: "Jun 27, 2025",
    readTime: "6 min read",
    topic: "Backend",
    tags: ["java", "redis", "docker"],
    summary:
      "Isolating container workers and bounding per-tenant queues under bursty REST workloads.",
    markdown: `> [!NOTE]
> Unbounded worker queues hide capacity saturation until memory spikes crash every healthy node simultaneously.

## Bounded Consumer Groups

Partitioning incoming jobs across fair per-tenant consumer buckets ensures one noisy workload cannot starve interactive latency:

\`\`\`bash
redis-cli XPENDING jobs:execute worker-pool - + 20
\`\`\`

- [x] Explicit max queue depth before returning HTTP \`429 Too Many Requests\`
- [x] Per-container CPU & memory cgroup caps in Docker
- [ ] Dead-letter stream inspection UI
`,
  },
]

export const GUIDES_SHELVES: GardenShelf[] = [
  {
    id: "shelf-systems",
    title: "Systems & Storage",
    count: 12,
    description:
      "The guides I refer back to when thinking about write-ahead logs, mmap IO, and crash-consistent storage engines.",
    postSlug: "lock-free-wal-rust",
    kind: "systems",
  },
  {
    id: "shelf-motion",
    title: "Frontend Motion",
    count: 8,
    description:
      "Notes on ScrollTrigger choreography, Lenis inertia, GPU transforms, and motion that stays responsive at 120Hz.",
    postSlug: "lenis-gsap-physics",
    kind: "motion",
  },
  {
    id: "shelf-db",
    title: "Database Internals",
    count: 9,
    description:
      "Practical patterns for safe PostgreSQL DDL migrations, concurrent indexing, and predictable lock timeouts.",
    postSlug: "postgres-zero-downtime",
    kind: "database",
  },
  {
    id: "shelf-queues",
    title: "Distributed Queues",
    count: 5,
    description:
      "Backpressure, worker leasing, and isolating untrusted code execution sandboxes under unpredictable load.",
    postSlug: "queue-backpressure",
    kind: "queues",
  },
]

export const SERIES_LIST: GardenSeries[] = [
  {
    slug: "/series/storage-engines",
    title: "Writing a Storage Engine from Scratch",
    postSlug: "lock-free-wal-rust",
    kind: "systems",
    description:
      "A multi-part walkthrough covering ring buffers, aligned sector writes, CRC checks, and crash recovery.",
  },
  {
    slug: "/series/scroll-choreography",
    title: "Calm Choreography for Web Interfaces",
    postSlug: "lenis-gsap-physics",
    kind: "motion",
    description:
      "How to build smooth scrolling, pinned narratives, and keyboard-first motion without fighting browser layout.",
  },
  {
    slug: "/series/zero-downtime-sql",
    title: "Production Postgres Operations",
    postSlug: "postgres-zero-downtime",
    kind: "database",
    description:
      "Field notes from evolving multi-terabyte schemas safely while production traffic stays live.",
  },
  {
    slug: "/series/digital-garden-craft",
    title: "Redesigns of this Website",
    postSlug: "keyboard-first-ui",
    kind: "design",
    description:
      "Notes on typography, studio palettes, selectable accent colors, and keeping a personal site fast.",
  },
]

export const OPEN_PROJECTS: GardenProject[] = [
  {
    slug: "ledgerflow",
    name: "LedgerFlow API",
    year: "2026",
    tech: ["Java", "Spring Boot", "PostgreSQL", "Docker"],
    tagline:
      "Idempotent ledger service using the transactional outbox pattern and optimistic row versioning.",
    highlight: true,
    content: LATEST_POSTS.find((a) => a.slug === "spring-boot-outbox")?.markdown ?? "",
    repoUrl: "https://github.com/bharathandukuri",
  },
  {
    slug: "pulsequeue",
    name: "PulseQueue",
    year: "2026",
    tech: ["Java", "Docker", "Linux", "Bash"],
    tagline:
      "Sandboxed background job runner with bounded worker pools and resource isolation.",
    highlight: true,
    content: LATEST_POSTS.find((a) => a.slug === "queue-backpressure")?.markdown ?? "",
    repoUrl: "https://github.com/bharathandukuri",
  },
  {
    slug: "helios-log",
    name: "Helios Log",
    year: "2026",
    tech: ["PostgreSQL", "Linux", "Bash"],
    tagline:
      "Append-only write-ahead log exploring aligned buffers, CRC framing, and batch sync.",
    highlight: true,
    content: LATEST_POSTS.find((a) => a.slug === "lock-free-wal-rust")?.markdown ?? "",
    repoUrl: "https://github.com/bharathandukuri",
  },
  {
    slug: "kanso-motion",
    name: "Kanso Portfolio",
    year: "2026",
    tech: ["TypeScript", "ReactJS", "Tailwind CSS"],
    tagline:
      "Calm studio developer site with Next.js App Router, GSAP choreography, and Markdown articles.",
    highlight: true,
    content: LATEST_POSTS.find((a) => a.slug === "lenis-gsap-physics")?.markdown ?? "",
    repoUrl: "https://github.com/bharathandukuri",
  },
  {
    slug: "pg-safety",
    name: "pg-safety",
    year: "2025",
    tech: ["PostgreSQL", "Python", "Docker"],
    tagline:
      "Migration checker flagging unsafe ACCESS EXCLUSIVE locks before DDL hits production.",
    highlight: true,
    content: LATEST_POSTS.find((a) => a.slug === "postgres-zero-downtime")?.markdown ?? "",
    repoUrl: "https://github.com/bharathandukuri",
  },
  {
    slug: "cmd-palette",
    name: "FocusKey UI",
    year: "2025",
    tech: ["TypeScript", "ReactJS", "HTML", "CSS"],
    tagline:
      "Lightweight keyboard-first navigation primitives and ARIA-compliant command menus.",
    highlight: true,
    content: LATEST_POSTS.find((a) => a.slug === "keyboard-first-ui")?.markdown ?? "",
    repoUrl: "https://github.com/bharathandukuri",
  },
  {
    slug: "cloud-deploy-scripts",
    name: "InfraKick CLI",
    year: "2025",
    tech: ["Bash", "AWS", "Docker", "Linux"],
    tagline:
      "Idempotent server provisioning scripts for Spring Boot containers and RDS backups.",
    highlight: false,
    content: "",
    repoUrl: "https://github.com/bharathandukuri",
  },
  {
    slug: "query-atlas",
    name: "QueryAtlas",
    year: "2024",
    tech: ["NodeJS", "MySQL", "MongoDB", "TypeScript"],
    tagline:
      "Unified schema inspector comparing MySQL tables and MongoDB collections side by side.",
    highlight: false,
    content: "",
    repoUrl: "https://github.com/bharathandukuri",
  },
]
