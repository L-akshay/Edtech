import { getAllPages } from "@/lib/getAllPages";

// For static export, Next.js will generate this at build time
export const dynamic = "force-static";

export default async function sitemap() {
  const { staticPages, blogPages } = await getAllPages();

  // Convert to sitemap format
  const sitemapPages = staticPages.map((page) => {
    // Set priority based on page type
    let priority = 0.7;
    let changeFreq = "weekly";
    
    if (page.path === "/") {
      priority = 1.0;
      changeFreq = "weekly";
    } else if (page.path === "/about") {
      priority = 0.8;
      changeFreq = "monthly";
    } else if (page.path === "/blogs") {
      priority = 0.9;
      changeFreq = "daily";
    } else if (page.path === "/contact") {
      priority = 0.6;
      changeFreq = "monthly";
    } else if (page.path === "/privacy" || page.path === "/terms") {
      priority = 0.5;
      changeFreq = "yearly";
    }

    return {
      url: page.url,
      lastModified: new Date(),
      changeFrequency: changeFreq,
      priority,
    };
  });

  // Blog posts (will be populated as content grows)
  const sitemapBlogPages = blogPages.map((page) => ({
    url: page.url,
    lastModified: page.date ? new Date(page.date) : new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...sitemapPages, ...sitemapBlogPages];
}

