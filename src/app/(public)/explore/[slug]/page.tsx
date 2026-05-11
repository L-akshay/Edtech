import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, GraduationCap } from "lucide-react";
import { db } from "@/lib/db";
import { formatInTimezone } from "@/lib/datetime";
import { markdownToHtml, plainTextExcerpt } from "@/lib/markdown";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NavbarLanding } from "@/components/NavbarLanding";
import FooterSection from "@/components/FooterSection";

export const dynamic = "force-dynamic";

function formatLabel(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function formatPrice(priceInr: number, priceDisplay: string | null): string {
  if (priceDisplay) {
    return priceDisplay;
  }

  return `INR ${(priceInr / 100).toLocaleString("en-IN")}`;
}

function extractLearningOutcomes(markdown: string): string[] {
  const lines = markdown.split(/\r?\n/);
  const headingIndex = lines.findIndex((line) =>
    /^#{1,4}\s*(what you'll learn|learning outcomes|outcomes)\s*$/i.test(
      line.trim()
    )
  );

  if (headingIndex === -1) {
    return [];
  }

  const outcomes: string[] = [];

  for (const line of lines.slice(headingIndex + 1)) {
    const trimmed = line.trim();

    if (/^#{1,4}\s+/.test(trimmed)) {
      break;
    }

    const bullet = trimmed.match(/^[-*]\s+(.+)$/);
    if (bullet?.[1]) {
      outcomes.push(bullet[1].trim());
    }
  }

  return outcomes;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await db.course.findFirst({
    where: {
      slug,
      isPublished: true,
    },
    select: {
      title: true,
      description: true,
    },
  });

  if (!course) {
    return {
      title: "Course not found - QuranLearn",
    };
  }

  return {
    title: `${course.title} - QuranLearn`,
    description: plainTextExcerpt(course.description, 155),
  };
}

export default async function ExploreCourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const now = new Date();

  const course = await db.course.findFirst({
    where: {
      slug,
      isPublished: true,
    },
    include: {
      teacher: {
        select: {
          name: true,
          avatar: true,
        },
      },
      sessions: {
        where: {
          scheduledStart: { gte: now },
          status: { in: ["SCHEDULED", "LIVE"] },
        },
        orderBy: { scheduledStart: "asc" },
        take: 3,
        select: {
          id: true,
          title: true,
          scheduledStart: true,
          scheduledEnd: true,
          status: true,
        },
      },
    },
  });

  if (!course) {
    notFound();
  }

  const descriptionHtml = await markdownToHtml(course.description);
  const learningOutcomes = extractLearningOutcomes(course.description);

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
        <div className="mx-auto grid max-w-[1100px] gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="space-y-8">
            <div className="rounded-lg border border-gray-200 bg-white p-6 sm:p-10">
              <div className="mb-5 flex flex-wrap gap-2">
                <Badge>{formatLabel(course.type)}</Badge>
                <Badge variant="outline">{formatLabel(course.level)}</Badge>
              </div>
              <h1 className="font-serif text-[2.5rem] leading-tight text-black sm:text-[3.5rem]">
                {course.title}
              </h1>
              <p className="mt-4 max-w-[680px] text-base leading-relaxed text-gray-500">
                {plainTextExcerpt(course.description, 220)}
              </p>
              <div className="mt-8 grid gap-3 text-sm text-gray-600 sm:grid-cols-3">
                <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                  <p className="text-xs uppercase tracking-widest text-gray-400">
                    Type
                  </p>
                  <p className="mt-1 font-semibold text-black">
                    {formatLabel(course.type)}
                  </p>
                </div>
                <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                  <p className="text-xs uppercase tracking-widest text-gray-400">
                    Level
                  </p>
                  <p className="mt-1 font-semibold text-black">
                    {formatLabel(course.level)}
                  </p>
                </div>
                <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                  <p className="text-xs uppercase tracking-widest text-gray-400">
                    Price
                  </p>
                  <p className="mt-1 font-semibold text-black">
                    {formatPrice(course.priceInr, course.priceDisplay)}
                  </p>
                </div>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Course Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className="space-y-4 text-sm leading-7 text-gray-700 [&_a]:font-medium [&_a]:underline [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-black [&_h3]:font-serif [&_h3]:text-xl [&_h3]:text-black [&_li]:ml-5 [&_ol]:list-decimal [&_p]:leading-7 [&_ul]:list-disc"
                  dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                />
              </CardContent>
            </Card>

            {learningOutcomes.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>What you'll learn</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {learningOutcomes.map((outcome) => (
                      <li key={outcome} className="flex items-start gap-3 text-sm">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                        <span className="leading-6 text-gray-700">{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}

            <Card>
              <CardHeader>
                <CardTitle>Upcoming Sessions</CardTitle>
              </CardHeader>
              <CardContent>
                {course.sessions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No upcoming sessions are currently scheduled.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {course.sessions.map((session) => (
                      <div
                        key={session.id}
                        className="flex flex-col gap-3 rounded-lg border border-gray-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-medium text-black">{session.title}</p>
                          <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="h-4 w-4" />
                              {formatInTimezone(
                                session.scheduledStart,
                                "Asia/Kolkata",
                                "EEE, MMM d"
                              )}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {formatInTimezone(
                                session.scheduledStart,
                                "Asia/Kolkata",
                                "h:mm a zzz"
                              )}
                            </span>
                          </p>
                        </div>
                        <Badge variant="secondary">{formatLabel(session.status)}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          <aside className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>Teacher</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={course.teacher.avatar || ""}
                    alt={course.teacher.name}
                  />
                  <AvatarFallback>
                    {course.teacher.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-black">{course.teacher.name}</p>
                  <p className="text-sm text-muted-foreground">
                    QuranLearn instructor
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Enrollment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
                  <GraduationCap className="mt-0.5 h-5 w-5 text-black" />
                  <p className="text-sm leading-6 text-gray-600">
                    Enrollment by invitation only. Contact us to enroll after
                    your assessment.
                  </p>
                </div>
                <Button asChild className="btn-accent w-full">
                  <Link href="/contact">Contact us to enroll</Link>
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>

      <FooterSection />
    </div>
  );
}
