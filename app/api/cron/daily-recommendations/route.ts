import { NextResponse } from "next/server";
import { runNutritionRecommendation } from "@/lib/agent/nutrition-graph";
import { defaultDailyContext, defaultProfile } from "@/lib/demo/defaults";
import { demoStore } from "@/lib/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (secret && authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized cron request" }, { status: 401 });
  }

  const profile = demoStore.getProfile(defaultProfile.id) ?? defaultProfile;
  const dailyContext = demoStore.getDailyContext(defaultProfile.id) ?? {
    ...defaultDailyContext,
    date: new Date().toISOString().slice(0, 10)
  };
  const recommendation = await runNutritionRecommendation(profile, dailyContext);
  demoStore.saveRecommendation(recommendation);

  return NextResponse.json({
    status: "completed",
    message: "Daily recommendation generated in prototype mode.",
    runId: recommendation.runId,
    summary: recommendation.summary
  });
}
