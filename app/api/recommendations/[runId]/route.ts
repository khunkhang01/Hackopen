import { NextResponse } from "next/server";
import { demoStore } from "@/lib/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ runId: string }> }) {
  const { runId } = await context.params;
  const recommendation = demoStore.getRecommendation(runId);

  if (!recommendation) {
    return NextResponse.json({ error: "Recommendation run not found" }, { status: 404 });
  }

  return NextResponse.json({ recommendation });
}
