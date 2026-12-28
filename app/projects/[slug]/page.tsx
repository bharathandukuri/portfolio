import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ProjectDetailView } from "@/components/portfolio/ProjectDetailView"
import {
  getPortfolioProfile,
  getProjectBySlug,
  getProjects,
} from "@/lib/portfolio-repo"

export const dynamic = "force-dynamic"
export const dynamicParams = true

interface ProjectPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params
  const [project, profile] = await Promise.all([
    getProjectBySlug(slug),
    getPortfolioProfile(),
  ])
  if (!project) {
    return { title: `Project Not Found — ${profile.fullName}` }
  }
  return {
    title: `${project.name} — ${profile.fullName}`,
    description: project.tagline,
  }
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const projects = await getProjects()
  const index = projects.findIndex((item) => item.slug === slug)
  if (index === -1) {
    notFound()
  }

  const project = projects[index]
  const projectsWithContent = projects.filter((p) => p.content.trim())
  const contentIdx = projectsWithContent.findIndex(
    (p) => p.slug === project.slug
  )
  const prevProject =
    contentIdx > 0 ? projectsWithContent[contentIdx - 1] : null
  const nextProject =
    contentIdx !== -1 && contentIdx < projectsWithContent.length - 1
      ? projectsWithContent[contentIdx + 1]
      : null

  return (
    <ProjectDetailView
      key={project.slug}
      project={project}
      prevProject={prevProject}
      nextProject={nextProject}
    />
  )
}
