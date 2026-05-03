import { evidenceCatalog } from "@/lib/data/evidence";
import type {
  ActionIntent,
  DailyContext,
  EvidenceItem,
  IngredientCandidate,
  MenuOption,
  NutritionFacts,
  NutritionPriority,
  SafetyFlag,
  UserProfile
} from "@/lib/schemas";
import type { MenuCompositionTool, ToolRegistry } from "@/lib/tools/types";

const includesAny = (source: string[], targets: string[]) => {
  const haystack = source.map((item) => item.toLowerCase());
  return targets.some((target) => haystack.some((item) => item.includes(target.toLowerCase())));
};

const scoreFromPriority = (priorityIds: string[]) => {
  const base = 0.64 + priorityIds.length * 0.08;
  return Math.min(0.96, Number(base.toFixed(2)));
};

const facts = (
  calories: number,
  protein: number,
  carbs: number,
  fat: number,
  fiber: number,
  sodiumMg: number,
  micronutrients: NutritionFacts["micronutrients"]
): NutritionFacts => ({ calories, protein, carbs, fat, fiber, sodiumMg, micronutrients });

export const createIngredientCandidates = (
  priorities: NutritionPriority[],
  evidence: EvidenceItem[]
): IngredientCandidate[] => {
  const seen = new Set<string>();
  return evidence
    .filter((item) => priorities.some((priority) => priority.id === item.topic))
    .filter((item) => {
      const key = item.ingredient.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((item) => ({
      ingredient: item.ingredient,
      activeCompounds: item.activeCompounds,
      supports: [item.topic],
      avoidFor: item.ingredient === "turmeric" ? ["blood thinner medication caution"] : [],
      reason: item.effect
    }));
};

export const filterMenusForAllergies = (menus: MenuOption[], allergies: string[]): MenuOption[] => {
  if (allergies.length === 0) return menus;
  return menus.filter((menu) => !includesAny(menu.ingredients, allergies));
};

export const createMockToolRegistry = (): ToolRegistry & { menuComposer: MenuCompositionTool } => ({
  wearable: {
    async getDailyContext() {
      return {
        sleep: { hours: 6.4, quality: 3 },
        activityMinutes: 32,
        wearable: { restingHeartRate: 68, stressScore: 44 }
      };
    }
  },
  environment: {
    async getEnvironment(location) {
      const denseCity = /bangkok|กรุงเทพ|เชียงใหม่/i.test(`${location.city} ${location.district ?? ""}`);
      return {
        pm25: denseCity ? 48 : 22,
        weather: {
          tempC: denseCity ? 33 : 29,
          humidity: denseCity ? 66 : 58,
          condition: denseCity ? "hot with moderate PM2.5" : "warm and clear"
        }
      };
    }
  },
  evidenceSearch: {
    async search(priorities) {
      const priorityIds = priorities.map((priority) => priority.id);
      return evidenceCatalog.filter((item) => priorityIds.includes(item.topic));
    }
  },
  restaurantSearch: {
    async findMenus(menuOptions, location) {
      const cityBoost = /bangkok|กรุงเทพ/i.test(location.city) ? 0.1 : 0.03;
      return menuOptions.map((menu) => ({
        ...menu,
        availabilityScore: Math.min(0.98, Number((menu.availabilityScore + cityBoost).toFixed(2))),
        simulatedVendors:
          menu.sourceType === "home"
            ? ["Villa Market demo", "Tops Online demo"]
            : ["Green Bowl Cafe demo", "Local Thai Kitchen demo", "Delivery partner demo"]
      }));
    }
  },
  grocery: {
    async planBasket(menu, location) {
      return {
        store: /bangkok|กรุงเทพ/i.test(location.city) ? "Tops Online demo basket" : "Local grocery demo basket",
        items: menu.ingredients.slice(0, 8)
      };
    }
  },
  delivery: {
    async planDelivery(menu) {
      return {
        provider: "Delivery sandbox",
        etaMinutes: menu.prepMinutes + 18,
        checkoutNote: `Human approval required before placing simulated order for ${menu.name}.`
      };
    }
  },
  map: {
    async planRoute(menu, location) {
      return {
        destination: `${menu.simulatedVendors[0] ?? "Green Bowl Cafe demo"}, ${location.district ?? location.city}`,
        etaMinutes: 18,
        transportMode: "walk + transit"
      };
    }
  },
  menuComposer: {
    async compose(profile, priorities, ingredients, evidence) {
      const priorityIds = priorities.map((priority) => priority.id);
      const byIngredient = (names: string[]) => evidence.filter((item) => names.includes(item.ingredient));
      const baseMenus: MenuOption[] = [
        {
          id: "broccoli-turmeric-rice-bowl",
          name: "Broccoli sprout turmeric rice bowl",
          description: "Brown rice bowl with broccoli sprout, turmeric tofu, leafy greens, ginger dressing, and pumpkin seed.",
          modeOptions: ["dine_in", "cook", "delivery"],
          ingredients: ["brown rice", "broccoli sprout", "turmeric", "tofu", "mixed leafy greens", "ginger", "pumpkin seed"],
          nutritionFacts: facts(540, 24, 70, 18, 13, 620, {
            magnesium: "good source",
            vitaminK: "high",
            polyphenols: "diverse"
          }),
          activeCompounds: ["sulforaphane", "curcumin", "gingerols", "magnesium"],
          benefits: [
            "Supports antioxidant food pattern for high PM exposure days",
            "Balanced protein and fiber for steady energy",
            "Uses culinary spices without supplement-level claims"
          ],
          evidence: byIngredient(["broccoli sprout", "turmeric", "mixed leafy greens", "ginger"]),
          prepMinutes: 28,
          availabilityScore: 0.76,
          dailyFitScore: scoreFromPriority(priorityIds.filter((id) => ["pm_exposure", "longevity", "gut"].includes(id))),
          allergyWarnings: [],
          sourceType: "mixed",
          simulatedVendors: ["Green Bowl Cafe demo"]
        },
        {
          id: "sleep-support-oat-bowl",
          name: "Evening oat bowl with tart cherry and pumpkin seed",
          description: "Warm oats with tart cherry, banana, pumpkin seed, cinnamon, and unsweetened yogurt or soy yogurt.",
          modeOptions: ["cook", "delivery"],
          ingredients: ["oats", "tart cherry", "pumpkin seed", "banana", "cinnamon", "yogurt"],
          nutritionFacts: facts(430, 18, 63, 12, 10, 210, {
            magnesium: "good source",
            tryptophan: "present",
            betaGlucan: "present"
          }),
          activeCompounds: ["melatonin", "anthocyanins", "magnesium", "tryptophan", "beta-glucan"],
          benefits: [
            "Gentle evening option for sleep-focused days",
            "Fiber-rich carbohydrates for satiety",
            "Keeps caffeine and heavy fat low near bedtime"
          ],
          evidence: byIngredient(["tart cherry", "pumpkin seed", "oats"]),
          prepMinutes: 12,
          availabilityScore: 0.82,
          dailyFitScore: scoreFromPriority(priorityIds.filter((id) => ["sleep", "energy"].includes(id))),
          allergyWarnings: [],
          sourceType: "home",
          simulatedVendors: ["Tops Online demo"]
        },
        {
          id: "ginger-green-soup",
          name: "Ginger green soup with tofu and herbs",
          description: "Light soup with tofu, leafy greens, ginger, mushrooms, and rice noodles for a warm low-sodium meal.",
          modeOptions: ["dine_in", "cook", "delivery"],
          ingredients: ["tofu", "mixed leafy greens", "ginger", "mushroom", "rice noodle", "lime"],
          nutritionFacts: facts(390, 22, 52, 10, 8, 530, {
            folate: "good source",
            vitaminC: "present",
            hydration: "supportive"
          }),
          activeCompounds: ["gingerols", "folate", "polyphenols"],
          benefits: [
            "Warm option when digestion or stress is part of the day",
            "Moderate sodium for a restaurant-compatible choice",
            "Easy to adapt for vegetarian or balanced diets"
          ],
          evidence: byIngredient(["ginger", "mixed leafy greens"]),
          prepMinutes: 20,
          availabilityScore: 0.86,
          dailyFitScore: scoreFromPriority(priorityIds.filter((id) => ["gut", "longevity"].includes(id))),
          allergyWarnings: [],
          sourceType: "mixed",
          simulatedVendors: ["Local Thai Kitchen demo"]
        }
      ];

      const allergyFlags = (menu: MenuOption): SafetyFlag[] =>
        profile.foodAllergies
          .filter((allergy) => includesAny(menu.ingredients, [allergy]))
          .map((allergy) => ({
            severity: "block",
            label: `Avoid ${allergy}`,
            detail: `${menu.name} includes or may include ${allergy}.`,
            blocking: true
          }));

      const dietFiltered =
        profile.dietPreference === "vegan"
          ? baseMenus.filter((menu) => !includesAny(menu.ingredients, ["yogurt"]))
          : baseMenus;

      return filterMenusForAllergies(
        dietFiltered.map((menu) => ({
          ...menu,
          allergyWarnings: allergyFlags(menu),
          description:
            ingredients.length > 0
              ? menu.description
              : `${menu.description} This is generated from baseline longevity guidance.`
        })),
        profile.foodAllergies
      ).sort((a, b) => b.dailyFitScore - a.dailyFitScore);
    }
  }
});

export const intentLabel = (intent: ActionIntent) => {
  if (intent === "dine_in") return "ไปกินที่ร้าน";
  if (intent === "cook") return "ทำเอง";
  return "สั่ง delivery";
};
