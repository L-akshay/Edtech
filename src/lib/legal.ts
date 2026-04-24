import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkHtml from "remark-html";

const legalDir = path.join(process.cwd(), "content/legal");

export interface LegalPage {
  title: string;
  content: string;
  htmlContent?: string;
}

export async function getLegalPage(slug: "privacy" | "terms"): Promise<LegalPage | null> {
  try {
    const filePath = path.join(legalDir, `${slug}.md`);
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);
    const processed = await remark().use(remarkHtml).process(content);
    const htmlContent = processed.toString();
    return {
      title: (data.title as string) || (slug === "privacy" ? "Privacy Policy" : "Terms of Use"),
      content: content.trim(),
      htmlContent,
    };
  } catch {
    return null;
  }
}
