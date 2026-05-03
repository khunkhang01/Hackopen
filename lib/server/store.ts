import type { ActionIntent, ActionPlan, DailyContext, RecommendationResult, UserProfile } from "@/lib/schemas";

type MenuSelection = {
  runId: string;
  menuId: string;
  intent: ActionIntent;
  createdAt: string;
};

type Feedback = {
  runId: string;
  rating: number;
  chosenMenuId?: string;
  comment?: string;
  createdAt: string;
};

const profiles = new Map<string, UserProfile>();
const dailyContexts = new Map<string, DailyContext>();
const recommendations = new Map<string, RecommendationResult>();
const selections = new Map<string, MenuSelection>();
const actionPlans = new Map<string, ActionPlan>();
const feedback = new Map<string, Feedback[]>();

export const demoStore = {
  saveProfile(profile: UserProfile) {
    profiles.set(profile.id, profile);
    return profile;
  },
  getProfile(userId = "demo-user") {
    return profiles.get(userId);
  },
  saveDailyContext(userId: string, context: DailyContext) {
    dailyContexts.set(userId, context);
    return context;
  },
  getDailyContext(userId = "demo-user") {
    return dailyContexts.get(userId);
  },
  saveRecommendation(result: RecommendationResult) {
    recommendations.set(result.runId, result);
    return result;
  },
  getRecommendation(runId: string) {
    return recommendations.get(runId);
  },
  listRecommendations() {
    return [...recommendations.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  saveSelection(selection: MenuSelection) {
    selections.set(selection.runId, selection);
    return selection;
  },
  getSelection(runId: string) {
    return selections.get(runId);
  },
  saveActionPlan(plan: ActionPlan) {
    actionPlans.set(plan.id, plan);
    return plan;
  },
  saveFeedback(item: Feedback) {
    const list = feedback.get(item.runId) ?? [];
    list.push(item);
    feedback.set(item.runId, list);
    return item;
  }
};
