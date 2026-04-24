import fs from "fs"
import path from "path"
import matter from "gray-matter"

const testimonialsDirectory = path.join(process.cwd(), "content/testimonials")

export interface Testimonial {
  author: string
  role: string
  location: string
  quote: string
  date?: string
  slug: string
  rating?: number
  photo?: string
}

export function getAllTestimonials(): Testimonial[] {
  try {
    // Check if directory exists
    if (!fs.existsSync(testimonialsDirectory)) {
      return []
    }

    const fileNames = fs.readdirSync(testimonialsDirectory)
    const allTestimonials = fileNames
      .filter((name) => name.endsWith(".md"))
      .map((fileName) => {
        const fullPath = path.join(testimonialsDirectory, fileName)
        const fileContents = fs.readFileSync(fullPath, "utf8")
        const { data, content } = matter(fileContents)

        return {
          slug: fileName.replace(/\.md$/, ""),
          author: data.author || "",
          role: data.role || "",
          location: data.location || "",
          quote: content.trim(),
          date: data.date || undefined,
          rating: data.rating != null ? Number(data.rating) : undefined,
          photo: data.photo || undefined,
        }
      })

    return allTestimonials
  } catch (error) {
    console.error("Error loading testimonials:", error)
    return []
  }
}

export function getTestimonialBySlug(slug: string): Testimonial | null {
  try {
    const fullPath = path.join(testimonialsDirectory, `${slug}.md`)
    if (!fs.existsSync(fullPath)) {
      return null
    }

    const fileContents = fs.readFileSync(fullPath, "utf8")
    const { data, content } = matter(fileContents)

    return {
      slug,
      author: data.author || "",
      role: data.role || "",
      location: data.location || "",
      quote: content.trim(),
      date: data.date || undefined,
      rating: data.rating != null ? Number(data.rating) : undefined,
      photo: data.photo || undefined,
    }
  } catch (error) {
    console.error(`Error loading testimonial ${slug}:`, error)
    return null
  }
}

