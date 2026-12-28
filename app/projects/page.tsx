import type { Metadata } from "next"
import { Suspense } from "react"

import { ProjectsDirectory } from "@/components/portfolio/ProjectsDirectory"
import { getPortfolioProfile, getProjects } from "@/lib/portfolio-repo"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPortfolioProfile()
  return {
    title: `Projects — ${profile.fullName}`,
    description: `Explore software engineering projects, repositories, and writeups by ${profile.fullName}.`,
  }
}

export default async function ProjectsPage() {
  const projects = await getProjects()

  return (
    <Suspense>
      <ProjectsDirectory projects={projects} />
    </Suspense>
  )
}
