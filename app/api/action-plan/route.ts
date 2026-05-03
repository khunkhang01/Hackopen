import { NextResponse } from "next/server";
import { buildActionPlan } from "@/lib/agent/action-planner";
import { ActionPlanRequestSchema } from "@/lib/schemas";
import { demoStore } from "@/lib/server/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = ActionPlanRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action plan request", issues: parsed.error.flatten() }, { status: 400 });
  }

  const run = demoStore.getRecommendation(parsed.data.runId);
  const menu = run?.menuOptions.find((item) => item.id === parsed.data.menuId);

  if (!run || !menu) {
    return NextResponse.json({ error: "Run or menu not found" }, { status: 404 });
  }

  const plan = await buildActionPlan(run, menu, parsed.data.intent, parsed.data.profile, parsed.data.dailyContext);
  demoStore.saveActionPlan(plan);
  return NextResponse.json({ actionPlan: plan });
}
