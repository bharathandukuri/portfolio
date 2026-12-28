import { GardenHero } from "@/components/portfolio/GardenHero"
import { MoreAboutSection } from "@/components/portfolio/MoreAboutSection"
import { ProjectsGridSection } from "@/components/portfolio/ProjectsGridSection"
import { getPortfolioProfile, getProjectSummaries } from "@/lib/portfolio-repo"

export const revalidate = 3600

export default async function Page() {
  const [profile, projects] = await Promise.all([
    getPortfolioProfile(),
    getProjectSummaries(),
  ])

  return (
    <>
      <GardenHero profile={profile} />
      <ProjectsGridSection projects={projects} />
      <MoreAboutSection content={profile.moreAbout} />
    </>
  )
}
