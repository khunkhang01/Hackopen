import type { DailyContext, NutritionPriority, UserProfile } from "@/lib/schemas";

export const planNutritionPriorities = (profile: UserProfile, context: DailyContext): NutritionPriority[] => {
  const priorities: NutritionPriority[] = [];

  if (context.pm25 >= 35 || profile.healthGoals.includes("pm_exposure")) {
    priorities.push({
      id: "pm_exposure",
      label: "Air-pollution resilience",
      rationale:
        "PM2.5 is elevated today, so the meal pattern should emphasize antioxidant-rich plants and anti-inflammatory culinary ingredients.",
      supportNutrients: ["sulforaphane", "vitamin C", "polyphenols", "omega-3 pattern"],
      confidence: context.pm25 >= 35 ? 0.86 : 0.68,
      riskLevel: context.pm25 >= 75 ? "medium" : "low"
    });
  }

  if (context.sleep.hours < 7 || context.sleep.quality <= 3 || profile.healthGoals.includes("sleep")) {
    priorities.push({
      id: "sleep",
      label: "Sleep-supportive evening nutrition",
      rationale:
        "Sleep duration or quality is below target, so prioritize magnesium, tryptophan-containing foods, and a lighter evening meal.",
      supportNutrients: ["magnesium", "tryptophan", "anthocyanins", "complex carbohydrates"],
      confidence: context.sleep.hours < 6 ? 0.84 : 0.72,
      riskLevel: "low"
    });
  }

  if (context.mood.energy <= 2 || context.workLoad >= 4 || profile.healthGoals.includes("energy")) {
    priorities.push({
      id: "energy",
      label: "Steady energy",
      rationale:
        "Workload or energy signals suggest a meal with fiber-rich carbohydrates and enough protein to reduce energy swings.",
      supportNutrients: ["fiber", "protein", "complex carbohydrates", "B vitamins"],
      confidence: 0.74,
      riskLevel: "low"
    });
  }

  if (/stomach|gut|bloat|ท้อง/i.test(context.mood.voiceNote ?? "") || profile.healthGoals.includes("gut")) {
    priorities.push({
      id: "gut",
      label: "Digestive comfort",
      rationale:
        "The check-in mentions digestion, so use warm, moderate-fat meals with ginger and fiber rather than heavy foods.",
      supportNutrients: ["gingerols", "soluble fiber", "hydration"],
      confidence: 0.67,
      riskLevel: "low"
    });
  }

  priorities.push({
    id: "longevity",
    label: "Longevity baseline",
    rationale:
      "Every daily recommendation keeps a baseline of plant diversity, fiber, and micronutrient density for long-term healthy eating patterns.",
    supportNutrients: ["fiber", "folate", "vitamin K", "polyphenols"],
    confidence: 0.78,
    riskLevel: "low"
  });

  const unique = new Map<string, NutritionPriority>();
  for (const priority of priorities) unique.set(priority.id, priority);
  return [...unique.values()].sort((a, b) => b.confidence - a.confidence);
};
