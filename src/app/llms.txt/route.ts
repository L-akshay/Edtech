import { getAllPages } from "@/lib/getAllPages";

export const dynamic = "force-static";

const siteUrl = "https://learnquranonline.com";

const siteInfo = {
  name: "Learn Quran Online",
  description: "Learn Quran online with certified tutors. Tajweed, reading, and memorization for all ages.",
  tagline: "Online Quran Learning Platform",
};

function getPageDescription(url: string): string {
  const pathname = new URL(url).pathname;
  const pageDescriptions: Record<string, string> = {
    "/": "Home page - Online Quran learning with certified tutors",
    "/about": "About us - Learn about Learn Quran Online and our mission",
    "/contact": "Contact us - Get in touch with our team",
    "/terms": "Terms of Service - Legal terms and conditions",
    "/privacy": "Privacy Policy - How we handle your data and privacy",
  };
  if (pageDescriptions[pathname]) return pageDescriptions[pathname];
  if (pathname.startsWith("/blogs/")) {
    const slug = pathname.replace("/blogs/", "");
    return `Blog post: ${slug.replace(/-/g, " ")}`;
  }
  return "Page on Learn Quran Online";
}

export async function GET() {
  const { staticPages, blogPages } = await getAllPages();
  const allPages = [...staticPages, ...blogPages];
  const now = new Date();
  const lastUpdated = now.toISOString().split("T")[0];

  let content = `# ${siteInfo.name}\n\n`;
  content += `> ${siteInfo.tagline}\n\n`;
  content += `${siteInfo.description}\n\n`;
  content += `## Pages\n\n`;
  allPages.forEach((page) => {
    content += `- [${getPageDescription(page.url)}](${page.url})\n`;
  });
  content += `\n## Contact\n\n- Website: ${siteUrl}\n- Email: info@quranmasteronline.com\n\n`;
  content += `## Last Updated\n\n${lastUpdated}\n`;

  return new Response(content, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
