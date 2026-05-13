import Image from "next/image";
import Link from "next/link";
import {
  BookOpenCheck,
  CalendarCheck,
  ClipboardCheck,
  GraduationCap,
  ShieldCheck,
  Video,
} from "lucide-react";

const workflow = [
  {
    title: "Match with a teacher",
    description:
      "Students are paired with qualified Quran teachers based on level, goals, and schedule.",
    icon: GraduationCap,
  },
  {
    title: "Attend live classes",
    description:
      "Join a private live classroom with a focused lesson plan and simple dashboard access.",
    icon: Video,
  },
  {
    title: "Practice between sessions",
    description:
      "Homework, notes, and resources keep learning structured after every class.",
    icon: ClipboardCheck,
  },
  {
    title: "Track steady progress",
    description:
      "Parents and students can see schedules, attendance, assignments, and resources in one place.",
    icon: CalendarCheck,
  },
];

const trustPoints = [
  "Teacher-led, one-to-one Quran learning",
  "Role based dashboards for students, teachers, and admins",
  "Safe private learning flow for families",
  "Homework and notes connected to real sessions",
];

export default function PlatformExperienceSection() {
  return (
    <section id="features" className="px-5 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-[1180px]">
        <div className="mb-12 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-accent">
              Platform experience
            </p>
            <h2 className="font-serif text-4xl font-bold leading-tight text-primary sm:text-5xl">
              A calm learning system parents can trust.
            </h2>
          </div>
          <p className="max-w-2xl text-base leading-8 text-muted-foreground lg:ml-auto">
            QuranLearn brings the complete learning journey into one polished
            flow: live classes, teacher guidance, homework, notes, attendance,
            and progress visibility without making families manage the details.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {workflow.map(({ title, description, icon: Icon }) => (
            <div
              key={title}
              className="premium-surface hover-lift rounded-2xl p-5"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-primary">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid overflow-hidden rounded-2xl border border-border/80 bg-primary shadow-xl shadow-primary/10 lg:grid-cols-[1fr_0.9fr]">
          <div className="p-6 text-primary-foreground sm:p-8 lg:p-10">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-accent">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-3xl font-bold">
              Designed for real families, teachers, and daily Quran learning.
            </h3>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-primary-foreground/75">
              The interface keeps the spiritual tone of Quran learning while
              making operational work clear: who is teaching, what is scheduled,
              what is due, and where the next class happens.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {trustPoints.map((point) => (
                <div key={point} className="flex items-start gap-3">
                  <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span className="text-sm text-primary-foreground/80">
                    {point}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/explore" className="btn-accent px-6 py-3">
                Explore Courses
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-primary"
              >
                Login to Dashboard
              </Link>
            </div>
          </div>
          <div className="relative min-h-[280px]">
            <Image
              src="/reading-room.png"
              alt="Student reading Quran in a calm learning room"
              fill
              sizes="(min-width: 1024px) 520px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
