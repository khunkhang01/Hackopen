import { NextResponse } from "next/server";
import { FeedbackRequestSchema } from "@/lib/schemas";
import { demoStore } from "@/lib/server/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = FeedbackRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid feedback", issues: parsed.error.flatten() }, { status: 400 });
  }

  const saved = demoStore.saveFeedback({ ...parsed.data, createdAt: new Date().toISOString() });
  return NextResponse.json({ feedback: saved });
}
