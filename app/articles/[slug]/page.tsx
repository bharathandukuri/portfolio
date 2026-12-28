import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

import { ArticleReaderView } from "@/components/portfolio/ArticleReaderView"
import {
  getArticleBySlug,
  getArticles,
  getPortfolioProfile,
  getProjects,
} from "@/lib/portfolio-repo"

export const dynamic = "force-dynamic"
export const dynamicParams = true

interface ArticlePageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params
  const [article, profile] = await Promise.all([
    getArticleBySlug(slug),
    getPortfolioProfile(),
  ])
  if (!article) {
    return { title: `Article Not Found — ${profile.fullName}` }
  }
  return {
    title: `${article.title} — ${profile.fullName}`,
    description: article.summary,
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params
  const projects = await getProjects()
  const matchedProject = projects.find(
    (p) => p.articleSlug === slug || p.slug === slug
  )
  if (matchedProject && matchedProject.content.trim()) {
    redirect(`/projects/${matchedProject.slug}`)
  }

  const articles = await getArticles()
  const index = articles.findIndex((post) => post.slug === slug)
  if (index === -1) {
    notFound()
  }

  const article = articles[index]
  const prevArticle = index > 0 ? articles[index - 1] : null
  const nextArticle = index < articles.length - 1 ? articles[index + 1] : null

  return (
    <ArticleReaderView
      key={article.slug}
      article={article}
      prevArticle={prevArticle}
      nextArticle={nextArticle}
    />
  )
}
