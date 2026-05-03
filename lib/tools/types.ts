import type {
  ActionIntent,
  ActionPlan,
  DailyContext,
  EvidenceItem,
  IngredientCandidate,
  MenuOption,
  NutritionPriority,
  UserProfile
} from "@/lib/schemas";

export interface WearableTool {
  getDailyContext(userId: string): Promise<Pick<DailyContext, "sleep" | "activityMinutes" | "wearable">>;
}

export interface EnvironmentTool {
  getEnvironment(location: UserProfile["location"]): Promise<Pick<DailyContext, "pm25" | "weather">>;
}

export interface EvidenceSearchTool {
  search(priorities: NutritionPriority[]): Promise<EvidenceItem[]>;
}

export interface RestaurantSearchTool {
  findMenus(menuOptions: MenuOption[], location: UserProfile["location"]): Promise<MenuOption[]>;
}

export interface GroceryTool {
  planBasket(menu: MenuOption, location: UserProfile["location"]): Promise<ActionPlan["grocery"]>;
}

export interface DeliveryTool {
  planDelivery(menu: MenuOption, location: UserProfile["location"]): Promise<ActionPlan["delivery"]>;
}

export interface MapTool {
  planRoute(menu: MenuOption, location: UserProfile["location"]): Promise<ActionPlan["route"]>;
}

export interface ToolRegistry {
  wearable: WearableTool;
  environment: EnvironmentTool;
  evidenceSearch: EvidenceSearchTool;
  restaurantSearch: RestaurantSearchTool;
  grocery: GroceryTool;
  delivery: DeliveryTool;
  map: MapTool;
}

export interface MenuCompositionTool {
  compose(
    profile: UserProfile,
    priorities: NutritionPriority[],
    ingredients: IngredientCandidate[],
    evidence: EvidenceItem[]
  ): Promise<MenuOption[]>;
}
