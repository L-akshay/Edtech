import "server-only";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slug-utils";

export async function generateUniqueSlug(base: string): Promise<string> {
  const initialSlug = slugify(base);
  let slug = initialSlug;
  let counter = 1;

  while (true) {
    const existing = await db.course.findUnique({
      where: { slug }
    });

    if (!existing) {
      return slug;
    }

    counter++;
    slug = `${initialSlug}-${counter}`;
  }
}
