import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCourseOwnership } from "@/lib/auth-helpers";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    await requireCourseOwnership(courseId);

    const sessions = await db.classSession.findMany({
      where: { courseId },
      orderBy: { scheduledStart: "desc" },
      include: {
        _count: { select: { attendance: true } },
      },
    });

    return NextResponse.json(sessions);
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_NOT_FOUND") {
      return new NextResponse("Not Found", { status: 404 });
    }
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
