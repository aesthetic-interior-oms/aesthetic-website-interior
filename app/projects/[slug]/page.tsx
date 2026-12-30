import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BreadcrumbJsonLd, ProjectJsonLd } from "@/components/website/seo/json-ld"
import { ProjectShowcase } from "@/components/website/projects/project-showcase"
import { siteName } from "@/lib/site"
import { getProjectBySlug } from "@/lib/website-projects"

export const dynamic = "force-dynamic"

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = await getProjectBySlug(slug)

  if (!project) {
    return {
      title: "Project Not Found",
      description: "The requested interior design project could not be found.",
    }
  }

  const title = `${project.title} | ${siteName}`
  const description =
    project.description?.slice(0, 160) ||
    `${project.title} - Modern contemporary interior design project in ${project.location ?? "Dhaka, Bangladesh"} by ${siteName}.`

  const ogImages = project.bannerImage
    ? [
        {
          url: project.bannerImage,
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ]
    : undefined

  return {
    title,
    description,
    alternates: {
      canonical: `/projects/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/projects/${slug}`,
      type: "article",
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: project.bannerImage ? [project.bannerImage] : undefined,
    },
  }
}

export default async function ProjectDetailsPage({ params }: Props) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)

  if (!project) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] pt-20">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
          { name: project.title, path: `/projects/${slug}` },
        ]}
      />
      <ProjectJsonLd project={project} />
      <ProjectShowcase project={project} />
    </main>
  )
}
