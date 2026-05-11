import Link from "next/link";
import { Search } from "lucide-react";
import { db } from "@/lib/db";
import { plainTextExcerpt } from "@/lib/markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NavbarLanding } from "@/components/NavbarLanding";
import FooterSection from "@/components/FooterSection";
import type { CourseType } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

const typeFilters = [
  { label: "All", value: "all" },
  { label: "Nazra", value: "NAZRA" },
  { label: "Tajweed", value: "TAJWEED" },
  { label: "Hifz", value: "HIFZ" },
  { label: "Qaida", value: "QAIDA" },
  { label: "Arabic", value: "ARABIC" },
] as const;

function getSelectedType(value: string | undefined): CourseType | undefined {
  const match = typeFilters.find((filter) => filter.value === value);
  return match?.value === "all" ? undefined : match?.value;
}

function getExploreHref(type: string, q: string): string {
  const params = new URLSearchParams();

  if (type !== "all") {
    params.set("type", type);
  }

  if (q) {
    params.set("q", q);
  }

  const query = params.toString();
  return query ? `/explore?${query}` : "/explore";
}

function formatCourseType(type: string): string {
  return type.charAt(0) + type.slice(1).toLowerCase();
}

function formatPrice(priceInr: number, priceDisplay: string | null): string {
  if (priceDisplay) {
    return priceDisplay;
  }

  return `INR ${(priceInr / 100).toLocaleString("en-IN")}`;
}

export default async function ExploreCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const rawType = typeof params.type === "string" ? params.type : "all";
  const selectedType = getSelectedType(rawType);

  const courses = await db.course.findMany({
    where: {
      isPublished: true,
      ...(selectedType ? { type: selectedType } : {}),
      ...(q
        ? {
            title: {
              contains: q,
              mode: "insensitive" as const,
            },
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      type: true,
      level: true,
      priceInr: true,
      priceDisplay: true,
      teacher: {
        select: {
          name: true,
        },
      },
    },
  });

  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundImage: `
          linear-gradient(rgba(250, 250, 250, 0.82), rgba(245, 245, 245, 0.82)),
          url('/bg-pattern.png')
        `,
        backgroundRepeat: "repeat",
      }}
    >
      <NavbarLanding />

      <main className="px-6 pb-24 pt-28">
        <section className="mx-auto max-w-[1100px] space-y-8">
          <div className="max-w-[760px]">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
              Course directory
            </p>
            <h1 className="font-serif text-[2.4rem] leading-tight text-black sm:text-[3.4rem]">
              Explore live Quran learning courses
            </h1>
            <p className="mt-4 max-w-[680px] text-base leading-relaxed text-gray-500">
              Browse published courses taught by QuranLearn instructors. Enrollment is
              currently handled by invitation after an assessment call.
            </p>
          </div>

          <div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {typeFilters.map((filter) => {
                const isActive =
                  filter.value === "all"
                    ? !selectedType
                    : filter.value === selectedType;

                return (
                  <Link
                    key={filter.value}
                    href={getExploreHref(filter.value, q)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "border-black bg-black text-white"
                        : "border-gray-200 bg-white text-gray-600 hover:border-black hover:text-black"
                    }`}
                  >
                    {filter.label}
                  </Link>
                );
              })}
            </div>

            <form action="/explore" className="relative w-full sm:w-[280px]">
              {selectedType ? (
                <input type="hidden" name="type" value={selectedType} />
              ) : null}
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                name="q"
                defaultValue={q}
                placeholder="Search courses"
                type="search"
                className="h-10 rounded-full border-gray-200 bg-white pl-9"
              />
            </form>
          </div>

          {courses.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
              <p className="text-sm text-gray-500">No courses available yet</p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <article
                  key={course.id}
                  className="flex min-h-[300px] flex-col justify-between rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{formatCourseType(course.type)}</Badge>
                      <Badge variant="outline">{formatCourseType(course.level)}</Badge>
                    </div>
                    <div>
                      <h2 className="font-serif text-2xl leading-tight text-black">
                        {course.title}
                      </h2>
                      <p className="mt-2 text-sm text-gray-500">
                        Taught by {course.teacher.name}
                      </p>
                    </div>
                    <p className="text-sm leading-relaxed text-gray-600">
                      {plainTextExcerpt(course.description, 150)}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-gray-100 pt-4">
                    <p className="text-sm font-semibold text-black">
                      {formatPrice(course.priceInr, course.priceDisplay)}
                    </p>
                    <Button asChild size="sm" className="btn-dark">
                      <Link href={`/explore/${course.slug}`}>View details</Link>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <FooterSection />
    </div>
  );
}
