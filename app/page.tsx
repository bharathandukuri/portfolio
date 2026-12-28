import { GardenHero } from "@/components/portfolio/GardenHero"
import { MoreAboutSection } from "@/components/portfolio/MoreAboutSection"
import { ProjectsGridSection } from "@/components/portfolio/ProjectsGridSection"
import { getPortfolioProfile, getProjects } from "@/lib/portfolio-repo"

export const dynamic = "force-dynamic"

export default async function Page() {
  const [profile, projects] = await Promise.all([
    getPortfolioProfile(),
    getProjects(),
  ])

  return (
    <>
      <GardenHero profile={profile} />
      <ProjectsGridSection projects={projects} />
      <MoreAboutSection content={profile.moreAbout} />
    </>
  )
}
