import type { EvidenceItem } from "@/lib/schemas";

export const evidenceCatalog: EvidenceItem[] = [
  {
    topic: "sleep",
    ingredient: "tart cherry",
    activeCompounds: ["melatonin", "anthocyanins"],
    effect: "May support sleep duration and sleep quality as part of a calming evening routine.",
    evidenceLevel: "human",
    citation: {
      title: "Effect of tart cherry juice on melatonin levels and sleep quality",
      journal: "European Journal of Nutrition",
      year: 2012,
      url: "https://pubmed.ncbi.nlm.nih.gov/22038497/"
    },
    limitations: "Small human study; food response varies and should not be treated as insomnia therapy."
  },
  {
    topic: "sleep",
    ingredient: "pumpkin seed",
    activeCompounds: ["magnesium", "tryptophan", "zinc"],
    effect: "Provides minerals and amino acids involved in normal relaxation and neurotransmitter pathways.",
    evidenceLevel: "review",
    citation: {
      title: "Nutrients and botanicals for sleep quality",
      journal: "Nutrients",
      year: 2020,
      url: "https://pubmed.ncbi.nlm.nih.gov/32178272/"
    },
    limitations: "Evidence is supportive but not specific to every recipe or individual."
  },
  {
    topic: "pm_exposure",
    ingredient: "broccoli sprout",
    activeCompounds: ["sulforaphane", "glucoraphanin"],
    effect: "Supports antioxidant response pathways relevant to air pollution exposure resilience.",
    evidenceLevel: "human",
    citation: {
      title: "Broccoli sprout beverage enhances detoxication of airborne pollutants",
      journal: "Cancer Prevention Research",
      year: 2014,
      url: "https://pubmed.ncbi.nlm.nih.gov/24913818/"
    },
    limitations: "Evidence is about biomarker excretion, not disease prevention or lung treatment."
  },
  {
    topic: "pm_exposure",
    ingredient: "turmeric",
    activeCompounds: ["curcumin"],
    effect: "Often studied for inflammation signaling; useful as a culinary antioxidant spice.",
    evidenceLevel: "review",
    citation: {
      title: "Curcumin: a review of its effects on human health",
      journal: "Foods",
      year: 2017,
      url: "https://pubmed.ncbi.nlm.nih.gov/29065496/"
    },
    limitations: "Bioavailability varies; avoid high-dose supplement framing in this demo."
  },
  {
    topic: "energy",
    ingredient: "oats",
    activeCompounds: ["beta-glucan", "complex carbohydrates"],
    effect: "Supports steady energy through fiber-rich carbohydrates.",
    evidenceLevel: "review",
    citation: {
      title: "Oat beta-glucan and health-related outcomes",
      journal: "British Journal of Nutrition",
      year: 2014,
      url: "https://pubmed.ncbi.nlm.nih.gov/25011366/"
    },
    limitations: "Energy response depends on meal composition and total intake."
  },
  {
    topic: "gut",
    ingredient: "ginger",
    activeCompounds: ["gingerols", "shogaols"],
    effect: "Traditionally used for digestive comfort and studied for nausea support.",
    evidenceLevel: "review",
    citation: {
      title: "The effectiveness of ginger in the prevention of nausea and vomiting",
      journal: "Nutrition Journal",
      year: 2014,
      url: "https://pubmed.ncbi.nlm.nih.gov/24499377/"
    },
    limitations: "Not a substitute for care if symptoms are severe or persistent."
  },
  {
    topic: "longevity",
    ingredient: "mixed leafy greens",
    activeCompounds: ["folate", "lutein", "vitamin K", "polyphenols"],
    effect: "Adds micronutrient density and fiber to support healthy dietary patterns.",
    evidenceLevel: "review",
    citation: {
      title: "Fruit and vegetable consumption and all-cause mortality",
      journal: "International Journal of Epidemiology",
      year: 2017,
      url: "https://pubmed.ncbi.nlm.nih.gov/28338764/"
    },
    limitations: "Population-level association; individual needs vary."
  }
];
