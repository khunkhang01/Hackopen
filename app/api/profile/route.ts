import { NextResponse } from "next/server";
import { ProfileRequestSchema } from "@/lib/schemas";
import { demoStore } from "@/lib/server/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = ProfileRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile", issues: parsed.error.flatten() }, { status: 400 });
  }

  const profile = demoStore.saveProfile(parsed.data);
  return NextResponse.json({ profile });
}
