const baseUrl = "https://quranmasteronline.com";

/**
 * Get all pages (static + dynamic) for sitemap and llms.txt
 */
export async function getAllPages() {
  const staticPages = [
    {
      path: "/",
      url: baseUrl,
      description: "Home page - Online Quran learning with certified tutors",
    },
    {
      path: "/about",
      url: `${baseUrl}/about`,
      description: "About us - Learn about Learn Quran Online and our mission",
    },
    {
      path: "/blogs",
      url: `${baseUrl}/blogs`,
      description: "Blog - Articles, guides, and updates about Quran learning",
    },
    {
      path: "/contact",
      url: `${baseUrl}/contact`,
      description: "Contact us - Get in touch with our team",
    },
    {
      path: "/terms",
      url: `${baseUrl}/terms`,
      description: "Terms of Service - Legal terms and conditions",
    },
    {
      path: "/privacy",
      url: `${baseUrl}/privacy`,
      description: "Privacy Policy - How we handle your data and privacy",
    },
  ];

  let blogPages = [];
  try {
    const { getAllBlogs } = await import("./blogs");
    const blogs = getAllBlogs();
    blogPages = blogs.map((blog) => ({
      path: `/blogs/${blog.slug}`,
      url: `${baseUrl}/blogs/${blog.slug}`,
      description: `Blog post: ${blog.title || blog.slug.replace(/-/g, " ")}`,
      date: blog.date,
    }));
  } catch (error) {
    console.error("Error loading blogs:", error);
  }

  return {
    staticPages,
    blogPages,
    allPages: [...staticPages, ...blogPages],
  };
}
