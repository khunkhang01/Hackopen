import { z } from "zod";

export const ActionIntentSchema = z.enum(["dine_in", "cook", "delivery"]);
export type ActionIntent = z.infer<typeof ActionIntentSchema>;

export const LocationSchema = z.object({
  city: z.string().min(1),
  district: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional()
});

export const UserProfileSchema = z.object({
  id: z.string().default("demo-user"),
  name: z.string().min(1).max(80),
  age: z.number().int().min(13).max(120),
  biologicalSex: z.enum(["female", "male", "other", "prefer_not_to_say"]).default("prefer_not_to_say"),
  conditions: z.array(z.string()).default([]),
  medications: z.array(z.string()).default([]),
  foodAllergies: z.array(z.string()).default([]),
  drugAllergies: z.array(z.string()).default([]),
  dietPreference: z
    .enum(["balanced", "vegetarian", "vegan", "halal", "low_sodium", "high_protein"])
    .default("balanced"),
  healthGoals: z.array(z.enum(["sleep", "pm_exposure", "energy", "gut", "longevity"])).default(["longevity"]),
  preferredCuisines: z.array(z.string()).default(["Thai"]),
  location: LocationSchema,
  consentMemory: z.boolean().default(false),
  consentResearchUse: z.boolean().default(false)
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

export const WeatherSchema = z.object({
  tempC: z.number(),
  humidity: z.number().min(0).max(100),
  condition: z.string()
});

export const DailyContextSchema = z.object({
  id: z.string().default("today"),
  date: z.string(),
  pm25: z.number().min(0).max(500),
  weather: WeatherSchema,
  sleep: z.object({
    hours: z.number().min(0).max(24),
    quality: z.number().min(1).max(5)
  }),
  workLoad: z.number().min(1).max(5),
  mood: z.object({
    label: z.string().min(1),
    energy: z.number().min(1).max(5),
    voiceNote: z.string().optional()
  }),
  craving: z.string().default("fresh and warm"),
  activityMinutes: z.number().min(0).max(480).default(30),
  wearable: z.object({
    restingHeartRate: z.number().min(35).max(140),
    stressScore: z.number().min(0).max(100)
  })
});
export type DailyContext = z.infer<typeof DailyContextSchema>;

export const SafetyFlagSchema = z.object({
  severity: z.enum(["info", "caution", "block"]),
  label: z.string(),
  detail: z.string(),
  blocking: z.boolean().default(false)
});
export type SafetyFlag = z.infer<typeof SafetyFlagSchema>;

export const NutritionPrioritySchema = z.object({
  id: z.string(),
  label: z.string(),
  rationale: z.string(),
  supportNutrients: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  riskLevel: z.enum(["low", "medium", "high"])
});
export type NutritionPriority = z.infer<typeof NutritionPrioritySchema>;

export const EvidenceItemSchema = z.object({
  topic: z.string(),
  ingredient: z.string(),
  activeCompounds: z.array(z.string()),
  effect: z.string(),
  evidenceLevel: z.enum(["human", "review", "preclinical", "traditional"]),
  citation: z.object({
    title: z.string(),
    journal: z.string(),
    year: z.number().int(),
    url: z.string().url()
  }),
  limitations: z.string()
});
export type EvidenceItem = z.infer<typeof EvidenceItemSchema>;

export const IngredientCandidateSchema = z.object({
  ingredient: z.string(),
  activeCompounds: z.array(z.string()),
  supports: z.array(z.string()),
  avoidFor: z.array(z.string()).default([]),
  reason: z.string()
});
export type IngredientCandidate = z.infer<typeof IngredientCandidateSchema>;

export const NutritionFactsSchema = z.object({
  calories: z.number(),
  protein: z.number(),
  carbs: z.number(),
  fat: z.number(),
  fiber: z.number(),
  sodiumMg: z.number(),
  micronutrients: z.record(z.string(), z.string())
});
export type NutritionFacts = z.infer<typeof NutritionFactsSchema>;

export const MenuOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  modeOptions: z.array(ActionIntentSchema),
  ingredients: z.array(z.string()),
  nutritionFacts: NutritionFactsSchema,
  activeCompounds: z.array(z.string()),
  benefits: z.array(z.string()),
  evidence: z.array(EvidenceItemSchema),
  prepMinutes: z.number().int(),
  availabilityScore: z.number().min(0).max(1),
  dailyFitScore: z.number().min(0).max(1),
  allergyWarnings: z.array(SafetyFlagSchema).default([]),
  sourceType: z.enum(["restaurant", "home", "delivery", "mixed"]),
  simulatedVendors: z.array(z.string()).default([])
});
export type MenuOption = z.infer<typeof MenuOptionSchema>;

export const RecommendationResultSchema = z.object({
  runId: z.string(),
  createdAt: z.string(),
  profile: UserProfileSchema,
  dailyContext: DailyContextSchema,
  safetyFlags: z.array(SafetyFlagSchema),
  priorities: z.array(NutritionPrioritySchema),
  ingredientCandidates: z.array(IngredientCandidateSchema),
  menuOptions: z.array(MenuOptionSchema),
  summary: z.string(),
  disclaimer: z.string(),
  trace: z.array(z.string())
});
export type RecommendationResult = z.infer<typeof RecommendationResultSchema>;

export const ActionPlanSchema = z.object({
  id: z.string(),
  runId: z.string(),
  menuId: z.string(),
  intent: ActionIntentSchema,
  title: z.string(),
  steps: z.array(z.string()),
  estimatedTimeMinutes: z.number().int(),
  costRange: z.string(),
  approvalRequired: z.boolean(),
  simulationLabel: z.string(),
  safetyNotes: z.array(z.string()),
  route: z
    .object({
      destination: z.string(),
      etaMinutes: z.number(),
      transportMode: z.string()
    })
    .optional(),
  grocery: z
    .object({
      store: z.string(),
      items: z.array(z.string())
    })
    .optional(),
  delivery: z
    .object({
      provider: z.string(),
      etaMinutes: z.number(),
      checkoutNote: z.string()
    })
    .optional()
});
export type ActionPlan = z.infer<typeof ActionPlanSchema>;

export const ProfileRequestSchema = UserProfileSchema;
export const DailyContextRequestSchema = DailyContextSchema;

export const RecommendationRequestSchema = z.object({
  profile: UserProfileSchema,
  dailyContext: DailyContextSchema.optional()
});

export const MenuSelectionRequestSchema = z.object({
  runId: z.string(),
  menuId: z.string(),
  intent: ActionIntentSchema
});

export const ActionPlanRequestSchema = MenuSelectionRequestSchema.extend({
  profile: UserProfileSchema.optional(),
  dailyContext: DailyContextSchema.optional()
});

export const FeedbackRequestSchema = z.object({
  runId: z.string(),
  rating: z.number().min(1).max(5),
  chosenMenuId: z.string().optional(),
  comment: z.string().max(1000).optional()
});
