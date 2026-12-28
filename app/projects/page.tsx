import type { Metadata } from "next"
import { Suspense } from "react"

import { ProjectsDirectory } from "@/components/portfolio/ProjectsDirectory"
import { getPortfolioProfile, getProjectSummaries } from "@/lib/portfolio-repo"

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPortfolioProfile()
  return {
    title: `Projects — ${profile.fullName}`,
    description: `Explore software engineering projects, repositories, and writeups by ${profile.fullName}.`,
  }
}

export default async function ProjectsPage() {
  const projects = await getProjectSummaries()

  return (
    <Suspense>
      <ProjectsDirectory projects={projects} />
    </Suspense>
  )
}
