import type { DailyContext, MenuOption, SafetyFlag, UserProfile } from "@/lib/schemas";

const medicationCautions = [
  {
    match: /warfarin|blood thinner|anticoagulant|aspirin/i,
    label: "Medication caution",
    detail:
      "Because blood-thinning medication is listed, keep turmeric/leafy-green advice culinary and ask a clinician before supplement-level changes."
  },
  {
    match: /statin|simvastatin|atorvastatin/i,
    label: "Medication caution",
    detail:
      "Medication is listed, so this demo avoids supplement dosing and keeps recommendations food-based."
  }
];

export const evaluateSafety = (profile: UserProfile, context: DailyContext): SafetyFlag[] => {
  const flags: SafetyFlag[] = [];

  if (profile.foodAllergies.length > 0) {
    flags.push({
      severity: "caution",
      label: "Food allergy guardrail",
      detail: `Menus must exclude: ${profile.foodAllergies.join(", ")}.`,
      blocking: false
    });
  }

  for (const medication of profile.medications) {
    const caution = medicationCautions.find((item) => item.match.test(medication));
    if (caution) {
      flags.push({ severity: "caution", label: caution.label, detail: caution.detail, blocking: false });
    }
  }

  if (profile.conditions.some((condition) => /kidney|renal/i.test(condition))) {
    flags.push({
      severity: "caution",
      label: "Condition caution",
      detail: "Kidney-related conditions need clinician-guided potassium, protein, and mineral targets.",
      blocking: false
    });
  }

  if (context.sleep.hours < 4) {
    flags.push({
      severity: "caution",
      label: "Low sleep signal",
      detail: "Very low sleep can affect appetite and recovery. Food guidance is supportive only.",
      blocking: false
    });
  }

  return flags;
};

export const menuSafetyNotes = (profile: UserProfile, menu: MenuOption): string[] => {
  const notes = [
    "Wellness-only recommendation. It does not diagnose, treat, cure, or replace medical advice.",
    "Review ingredients before eating, especially with allergies or medication."
  ];

  if (profile.foodAllergies.length > 0) {
    notes.push(`Known allergy exclusions checked: ${profile.foodAllergies.join(", ")}.`);
  }

  if (menu.activeCompounds.includes("curcumin") && profile.medications.some((m) => /warfarin|blood thinner/i.test(m))) {
    notes.push("Turmeric is kept at culinary quantity in this simulated plan due to medication caution.");
  }

  return notes;
};
