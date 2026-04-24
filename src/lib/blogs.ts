import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { remark } from "remark"
import remarkHtml from "remark-html"

const blogsDirectory = path.join(process.cwd(), "content/blogs")

export interface BlogPost {
  slug: string
  title: string
  description: string
  author: string
  date: string
  featuredImage?: string
  featuredImageAlt?: string
  tags?: string[]
  seo?: {
    canonicalUrl?: string
    metaTitle?: string
    metaDescription?: string
    keywords?: string[]
  }
  content: string
  htmlContent?: string
}

export function getAllBlogs(): BlogPost[] {
  try {
    // Check if directory exists
    if (!fs.existsSync(blogsDirectory)) {
      return []
    }

    const fileNames = fs.readdirSync(blogsDirectory)
    const allBlogs = fileNames
      .filter((name) => name.endsWith(".md"))
      .map((fileName) => {
        const fullPath = path.join(blogsDirectory, fileName)
        const fileContents = fs.readFileSync(fullPath, "utf8")
        const { data, content } = matter(fileContents)

        const baseSlug = fileName.replace(/\.md$/, "")
        return {
          slug: (data.slug as string) || baseSlug,
          title: data.title || "",
          description: data.description || "",
          author: data.author || "",
          date: data.date || new Date().toISOString(),
          featuredImage: data.featuredImage || undefined,
          featuredImageAlt: data.featuredImageAlt || undefined,
          tags: data.tags || [],
          seo: data.seo || {},
          content: content.trim(),
        }
      })
      .sort((a, b) => {
        // Sort by date, newest first
        return new Date(b.date).getTime() - new Date(a.date).getTime()
      })

    return allBlogs
  } catch (error) {
    console.error("Error loading blogs:", error)
    return []
  }
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  try {
    let fullPath = path.join(blogsDirectory, `${slug}.md`)
    if (!fs.existsSync(fullPath)) {
      const fileNames = fs.readdirSync(blogsDirectory).filter((n) => n.endsWith(".md"))
      for (const fileName of fileNames) {
        const fp = path.join(blogsDirectory, fileName)
        const { data } = matter(fs.readFileSync(fp, "utf8"))
        if ((data.slug as string) === slug || fileName.replace(/\.md$/, "") === slug) {
          fullPath = fp
          break
        }
      }
      if (!fs.existsSync(fullPath)) return null
    }

    const fileContents = fs.readFileSync(fullPath, "utf8")
    const { data, content } = matter(fileContents)

    // Convert markdown to HTML
    const processedContent = await remark().use(remarkHtml).process(content)
    const htmlContent = processedContent.toString()

    const resolvedSlug = (data.slug as string) || path.basename(fullPath, ".md")
    return {
      slug: resolvedSlug,
      title: data.title || "",
      description: data.description || "",
      author: data.author || "",
      date: data.date || new Date().toISOString(),
      featuredImage: data.featuredImage || undefined,
      featuredImageAlt: data.featuredImageAlt || undefined,
      tags: data.tags || [],
      seo: data.seo || {},
      content: content.trim(),
      htmlContent,
    }
  } catch (error) {
    console.error(`Error loading blog ${slug}:`, error)
    return null
  }
}

