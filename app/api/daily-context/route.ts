import { NextResponse } from "next/server";
import { DailyContextRequestSchema } from "@/lib/schemas";
import { demoStore } from "@/lib/server/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json();
  const userId = typeof body.userId === "string" ? body.userId : "demo-user";
  const parsed = DailyContextRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid daily context", issues: parsed.error.flatten() }, { status: 400 });
  }

  const dailyContext = demoStore.saveDailyContext(userId, parsed.data);
  return NextResponse.json({ dailyContext });
}
