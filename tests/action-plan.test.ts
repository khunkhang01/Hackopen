import { describe, expect, it } from "vitest";
import { buildActionPlan } from "@/lib/agent/action-planner";
import { runNutritionRecommendation } from "@/lib/agent/nutrition-graph";
import { defaultDailyContext, defaultProfile } from "@/lib/demo/defaults";
import type { ActionIntent } from "@/lib/schemas";

describe("action planner", () => {
  it.each(["dine_in", "cook", "delivery"] as ActionIntent[])("creates human-approved %s plans", async (intent) => {
    const run = await runNutritionRecommendation(defaultProfile, defaultDailyContext);
    const menu = run.menuOptions[0];
    const plan = await buildActionPlan(run, menu, intent);

    expect(plan.intent).toBe(intent);
    expect(plan.approvalRequired).toBe(true);
    expect(plan.simulationLabel).toContain("Prototype simulation");
  });
});
