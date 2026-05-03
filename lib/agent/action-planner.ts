import { menuSafetyNotes } from "@/lib/agent/safety";
import type { ActionIntent, ActionPlan, DailyContext, MenuOption, RecommendationResult, UserProfile } from "@/lib/schemas";
import { ActionPlanSchema } from "@/lib/schemas";
import { createMockToolRegistry, intentLabel } from "@/lib/tools/mock-tools";

const tools = createMockToolRegistry();

export const buildActionPlan = async (
  run: RecommendationResult,
  menu: MenuOption,
  intent: ActionIntent,
  profileOverride?: UserProfile,
  _contextOverride?: DailyContext
): Promise<ActionPlan> => {
  const profile = profileOverride ?? run.profile;
  const base = {
    id: `plan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    runId: run.runId,
    menuId: menu.id,
    intent,
    approvalRequired: true,
    simulationLabel: "Prototype simulation: no booking, order, payment, or navigation is executed.",
    safetyNotes: menuSafetyNotes(profile, menu)
  };

  if (intent === "dine_in") {
    const route = await tools.map.planRoute(menu, profile.location);
    return ActionPlanSchema.parse({
      ...base,
      title: `${intentLabel(intent)}: ${menu.name}`,
      steps: [
        "Review ingredients and evidence notes in the menu card.",
        `Confirm the simulated destination: ${route?.destination ?? "nearby restaurant demo"}.`,
        "Check allergy and medication cautions before leaving.",
        "Approve the route handoff manually in a real integration."
      ],
      estimatedTimeMinutes: (route?.etaMinutes ?? 18) + 45,
      costRange: "฿180-320",
      route
    });
  }

  if (intent === "cook") {
    const grocery = await tools.grocery.planBasket(menu, profile.location);
    return ActionPlanSchema.parse({
      ...base,
      title: `${intentLabel(intent)}: ${menu.name}`,
      steps: [
        "Review the generated grocery basket.",
        "Wash and prepare vegetables, herbs, and protein.",
        "Cook grain or noodle base first, then add vegetables and protein.",
        "Finish with herbs/spices at culinary quantity and adjust salt lightly.",
        "Approve grocery checkout manually in a real integration."
      ],
      estimatedTimeMinutes: menu.prepMinutes + 25,
      costRange: "฿140-260",
      grocery
    });
  }

  const delivery = await tools.delivery.planDelivery(menu, profile.location);
  return ActionPlanSchema.parse({
    ...base,
    title: `${intentLabel(intent)}: ${menu.name}`,
    steps: [
      "Select the simulated delivery vendor.",
      "Check ingredient substitutions and allergy notes.",
      "Request less salt/sauce on the side if possible.",
      "Approve checkout manually in a real integration."
    ],
    estimatedTimeMinutes: delivery?.etaMinutes ?? 38,
    costRange: "฿220-380",
    delivery
  });
};
