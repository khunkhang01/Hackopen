import { describe, expect, it } from "vitest";
import { planNutritionPriorities } from "@/lib/agent/planner";
import { evaluateSafety } from "@/lib/agent/safety";
import { runNutritionRecommendation } from "@/lib/agent/nutrition-graph";
import { defaultDailyContext, defaultProfile } from "@/lib/demo/defaults";

describe("nutrition agent", () => {
  it("prioritizes antioxidant support on high PM days without treatment claims", async () => {
    const result = await runNutritionRecommendation(defaultProfile, { ...defaultDailyContext, pm25: 72 });
    expect(result.priorities.map((item) => item.id)).toContain("pm_exposure");
    expect(result.menuOptions.some((menu) => menu.activeCompounds.includes("sulforaphane"))).toBe(true);
    expect(result.summary.toLowerCase()).not.toContain("treat");
    expect(result.disclaimer).toContain("wellness guidance");
  });

  it("maps sleep issue to evidence-backed ingredients", () => {
    const priorities = planNutritionPriorities(defaultProfile, { ...defaultDailyContext, sleep: { hours: 5, quality: 2 } });
    expect(priorities.map((item) => item.id)).toContain("sleep");
  });

  it("adds allergy safety flags", () => {
    const flags = evaluateSafety({ ...defaultProfile, foodAllergies: ["tofu"] }, defaultDailyContext);
    expect(flags.some((flag) => flag.label === "Food allergy guardrail")).toBe(true);
  });
});
