import { END, GraphNode, START, StateGraph, StateSchema } from "@langchain/langgraph";
import { z } from "zod";
import { planNutritionPriorities } from "@/lib/agent/planner";
import { evaluateSafety } from "@/lib/agent/safety";
import type {
  DailyContext,
  EvidenceItem,
  IngredientCandidate,
  MenuOption,
  NutritionPriority,
  RecommendationResult,
  SafetyFlag,
  UserProfile
} from "@/lib/schemas";
import { RecommendationResultSchema } from "@/lib/schemas";
import { createIngredientCandidates, createMockToolRegistry } from "@/lib/tools/mock-tools";

const AgentState = new StateSchema({
  runId: z.string(),
  createdAt: z.string(),
  profile: z.custom<UserProfile>(),
  dailyContext: z.custom<DailyContext>(),
  safetyFlags: z.array(z.custom<SafetyFlag>()).default([]),
  priorities: z.array(z.custom<NutritionPriority>()).default([]),
  evidence: z.array(z.custom<EvidenceItem>()).default([]),
  ingredientCandidates: z.array(z.custom<IngredientCandidate>()).default([]),
  menuOptions: z.array(z.custom<MenuOption>()).default([]),
  summary: z.string().default(""),
  disclaimer: z.string().default(""),
  trace: z.array(z.string()).default([])
});

type AgentStateType = typeof AgentState;

const tools = createMockToolRegistry();

const intakeNormalizer: GraphNode<AgentStateType> = async (state) => {
  const generatedContext = await tools.wearable.getDailyContext(state.profile.id);
  const generatedEnvironment = await tools.environment.getEnvironment(state.profile.location);

  return {
    dailyContext: {
      ...state.dailyContext,
      sleep: state.dailyContext.sleep ?? generatedContext.sleep,
      activityMinutes: state.dailyContext.activityMinutes ?? generatedContext.activityMinutes,
      wearable: state.dailyContext.wearable ?? generatedContext.wearable,
      pm25: Number.isFinite(state.dailyContext.pm25) ? state.dailyContext.pm25 : generatedEnvironment.pm25,
      weather: state.dailyContext.weather ?? generatedEnvironment.weather
    },
    trace: [...state.trace, "IntakeNormalizer"]
  };
};

const safetyGuard: GraphNode<AgentStateType> = (state) => ({
  safetyFlags: evaluateSafety(state.profile, state.dailyContext),
  trace: [...state.trace, "SafetyGuard"]
});

const nutritionPlanner: GraphNode<AgentStateType> = (state) => ({
  priorities: planNutritionPriorities(state.profile, state.dailyContext),
  trace: [...state.trace, "NutritionPlanner"]
});

const evidenceMapper: GraphNode<AgentStateType> = async (state) => {
  const evidence = await tools.evidenceSearch.search(state.priorities);
  return {
    evidence,
    ingredientCandidates: createIngredientCandidates(state.priorities, evidence),
    trace: [...state.trace, "EvidenceMapper"]
  };
};

const menuComposer: GraphNode<AgentStateType> = async (state) => ({
  menuOptions: await tools.menuComposer.compose(
    state.profile,
    state.priorities,
    state.ingredientCandidates,
    state.evidence
  ),
  trace: [...state.trace, "MenuComposer"]
});

const availabilitySimulator: GraphNode<AgentStateType> = async (state) => ({
  menuOptions: await tools.restaurantSearch.findMenus(state.menuOptions, state.profile.location),
  trace: [...state.trace, "AvailabilitySimulator"]
});

const explanationSynthesizer: GraphNode<AgentStateType> = (state) => {
  const topPriority = state.priorities[0];
  const topMenu = state.menuOptions[0];
  return {
    summary: topPriority
      ? `วันนี้ระบบให้ความสำคัญกับ ${topPriority.label} และแนะนำ ${topMenu?.name ?? "เมนู plant-forward"} เป็นตัวเลือกแรก เพราะสอดคล้องกับข้อมูล PM, sleep, workload และความต้องการของผู้ใช้`
      : "วันนี้ระบบแนะนำเมนู plant-forward ที่มี fiber, protein, และ micronutrients สมดุล",
    disclaimer:
      "คำแนะนำนี้เป็น wellness guidance เท่านั้น ไม่ใช่การวินิจฉัย รักษา หรือทดแทนคำแนะนำจากแพทย์ โดยเฉพาะเมื่อมีโรคประจำตัว ยา หรืออาการรุนแรง",
    trace: [...state.trace, "ExplanationSynthesizer"]
  };
};

const graph = new StateGraph(AgentState)
  .addNode("IntakeNormalizer", intakeNormalizer)
  .addNode("SafetyGuard", safetyGuard)
  .addNode("NutritionPlanner", nutritionPlanner)
  .addNode("EvidenceMapper", evidenceMapper)
  .addNode("MenuComposer", menuComposer)
  .addNode("AvailabilitySimulator", availabilitySimulator)
  .addNode("ExplanationSynthesizer", explanationSynthesizer)
  .addEdge(START, "IntakeNormalizer")
  .addEdge("IntakeNormalizer", "SafetyGuard")
  .addEdge("SafetyGuard", "NutritionPlanner")
  .addEdge("NutritionPlanner", "EvidenceMapper")
  .addEdge("EvidenceMapper", "MenuComposer")
  .addEdge("MenuComposer", "AvailabilitySimulator")
  .addEdge("AvailabilitySimulator", "ExplanationSynthesizer")
  .addEdge("ExplanationSynthesizer", END)
  .compile();

export const runNutritionRecommendation = async (
  profile: UserProfile,
  dailyContext: DailyContext
): Promise<RecommendationResult> => {
  const runId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const createdAt = new Date().toISOString();
  const result = await graph.invoke({
    runId,
    createdAt,
    profile,
    dailyContext,
    safetyFlags: [],
    priorities: [],
    evidence: [],
    ingredientCandidates: [],
    menuOptions: [],
    summary: "",
    disclaimer: "",
    trace: []
  });

  return RecommendationResultSchema.parse({
    runId,
    createdAt,
    profile: result.profile,
    dailyContext: result.dailyContext,
    safetyFlags: result.safetyFlags,
    priorities: result.priorities,
    ingredientCandidates: result.ingredientCandidates,
    menuOptions: result.menuOptions,
    summary: result.summary,
    disclaimer: result.disclaimer,
    trace: result.trace
  });
};
