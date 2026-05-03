import { NextResponse } from "next/server";
import { defaultDailyContext } from "@/lib/demo/defaults";
import { runNutritionRecommendation } from "@/lib/agent/nutrition-graph";
import { RecommendationRequestSchema } from "@/lib/schemas";
import { demoStore } from "@/lib/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = RecommendationRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid recommendation request", issues: parsed.error.flatten() }, { status: 400 });
  }

  const dailyContext = parsed.data.dailyContext ?? demoStore.getDailyContext(parsed.data.profile.id) ?? defaultDailyContext;
  const result = await runNutritionRecommendation(parsed.data.profile, dailyContext);
  demoStore.saveProfile(parsed.data.profile);
  demoStore.saveDailyContext(parsed.data.profile.id, dailyContext);
  demoStore.saveRecommendation(result);

  return NextResponse.json({ runId: result.runId, status: "completed", recommendation: result });
}
