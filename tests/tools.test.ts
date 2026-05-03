import { describe, expect, it } from "vitest";
import { defaultProfile } from "@/lib/demo/defaults";
import { filterMenusForAllergies } from "@/lib/tools/mock-tools";
import type { MenuOption } from "@/lib/schemas";

describe("mock tools", () => {
  it("excludes menus containing known allergens", () => {
    const menu = {
      id: "x",
      name: "Tofu bowl",
      description: "",
      modeOptions: ["cook"],
      ingredients: ["tofu", "rice"],
      nutritionFacts: { calories: 1, protein: 1, carbs: 1, fat: 1, fiber: 1, sodiumMg: 1, micronutrients: {} },
      activeCompounds: [],
      benefits: [],
      evidence: [],
      prepMinutes: 1,
      availabilityScore: 0.5,
      dailyFitScore: 0.5,
      allergyWarnings: [],
      sourceType: "home",
      simulatedVendors: []
    } satisfies MenuOption;

    expect(filterMenusForAllergies([menu], ["tofu"])).toHaveLength(0);
    expect(defaultProfile.id).toBe("demo-user");
  });
});
