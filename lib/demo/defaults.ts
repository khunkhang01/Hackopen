import type { DailyContext, UserProfile } from "@/lib/schemas";

export const defaultProfile: UserProfile = {
  id: "demo-user",
  name: "Ari",
  age: 34,
  biologicalSex: "prefer_not_to_say",
  conditions: ["mild allergy history"],
  medications: [],
  foodAllergies: [],
  drugAllergies: [],
  dietPreference: "balanced",
  healthGoals: ["sleep", "pm_exposure", "longevity"],
  preferredCuisines: ["Thai", "Japanese"],
  location: {
    city: "Bangkok",
    district: "Pathum Wan",
    lat: 13.746,
    lng: 100.534
  },
  consentMemory: true,
  consentResearchUse: false
};

export const defaultDailyContext: DailyContext = {
  id: "today",
  date: new Date().toISOString().slice(0, 10),
  pm25: 52,
  weather: {
    tempC: 33,
    humidity: 66,
    condition: "hot with moderate PM2.5"
  },
  sleep: {
    hours: 5.8,
    quality: 3
  },
  workLoad: 4,
  mood: {
    label: "focused but tired",
    energy: 2,
    voiceNote: "Need food that helps sleep and feels light."
  },
  craving: "warm savory bowl",
  activityMinutes: 28,
  wearable: {
    restingHeartRate: 69,
    stressScore: 57
  }
};
