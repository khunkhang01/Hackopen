"use client";

import {
  Activity,
  AlertTriangle,
  Bell,
  BookOpen,
  CalendarClock,
  ChefHat,
  ChevronRight,
  HeartPulse,
  History,
  Home,
  Leaf,
  Loader2,
  MapPinned,
  Moon,
  PackageCheck,
  Pill,
  SearchCheck,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Utensils
} from "lucide-react";
import { useMemo, useState } from "react";
import { defaultDailyContext, defaultProfile } from "@/lib/demo/defaults";
import type { ActionIntent, ActionPlan, DailyContext, MenuOption, RecommendationResult, UserProfile } from "@/lib/schemas";

type Mode = "profile" | "checkin" | "recommend" | "menu" | "history";

const tabs: Array<{ id: Mode; label: string; icon: typeof Home }> = [
  { id: "profile", label: "Profile", icon: HeartPulse },
  { id: "checkin", label: "Check-in", icon: Activity },
  { id: "recommend", label: "AI", icon: Sparkles },
  { id: "menu", label: "Menu", icon: Utensils },
  { id: "history", label: "History", icon: History }
];

const splitList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const formatPercent = (value: number) => `${Math.round(value * 100)}%`;

const intentCopy: Record<ActionIntent, { label: string; icon: typeof Home }> = {
  dine_in: { label: "ร้าน", icon: MapPinned },
  cook: { label: "ทำเอง", icon: ChefHat },
  delivery: { label: "Delivery", icon: PackageCheck }
};

export default function HomePage() {
  const [mode, setMode] = useState<Mode>("recommend");
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [dailyContext, setDailyContext] = useState<DailyContext>(defaultDailyContext);
  const [conditionsText, setConditionsText] = useState(defaultProfile.conditions.join(", "));
  const [medicationsText, setMedicationsText] = useState(defaultProfile.medications.join(", "));
  const [allergiesText, setAllergiesText] = useState(defaultProfile.foodAllergies.join(", "));
  const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null);
  const [selectedMenuId, setSelectedMenuId] = useState<string>("");
  const [intent, setIntent] = useState<ActionIntent>("cook");
  const [actionPlan, setActionPlan] = useState<ActionPlan | null>(null);
  const [history, setHistory] = useState<RecommendationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("Ready");

  const selectedMenu = useMemo(
    () => recommendation?.menuOptions.find((menu) => menu.id === selectedMenuId) ?? recommendation?.menuOptions[0],
    [recommendation, selectedMenuId]
  );

  const buildCurrentProfile = () => ({
    ...profile,
    conditions: splitList(conditionsText),
    medications: splitList(medicationsText),
    foodAllergies: splitList(allergiesText)
  });

  const saveProfile = async (overrideProfile?: UserProfile) => {
    const nextProfile = overrideProfile ?? buildCurrentProfile();
    setProfile(nextProfile);
    await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nextProfile)
    });
    setStatus("Profile saved");
    return nextProfile;
  };

  const saveDailyContext = async () => {
    await fetch("/api/daily-context", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...dailyContext, userId: profile.id })
    });
    setStatus("Daily context saved");
  };

  const generateRecommendation = async () => {
    setIsLoading(true);
    setStatus("Running LangGraph demo");
    setActionPlan(null);

    try {
      const currentProfile = buildCurrentProfile();
      setProfile(currentProfile);
      await saveProfile(currentProfile);
      await saveDailyContext();
      const response = await fetch("/api/agent/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: currentProfile, dailyContext })
      });

      if (!response.ok) throw new Error("Recommendation failed");
      const payload = (await response.json()) as { recommendation: RecommendationResult };
      setRecommendation(payload.recommendation);
      setSelectedMenuId(payload.recommendation.menuOptions[0]?.id ?? "");
      setHistory((items) => [payload.recommendation, ...items].slice(0, 5));
      setStatus("Recommendation ready");
      setMode("recommend");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const generateActionPlan = async (menu: MenuOption) => {
    if (!recommendation) return;
    setIsLoading(true);
    setStatus("Preparing action plan");

    try {
      await fetch("/api/menu/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId: recommendation.runId, menuId: menu.id, intent })
      });
      const response = await fetch("/api/action-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId: recommendation.runId, menuId: menu.id, intent, profile, dailyContext })
      });
      if (!response.ok) throw new Error("Action planning failed");
      const payload = (await response.json()) as { actionPlan: ActionPlan };
      setActionPlan(payload.actionPlan);
      setStatus("Action plan ready");
      setMode("menu");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const runDailyCron = async () => {
    setIsLoading(true);
    setStatus("Manual daily run");
    try {
      const response = await fetch("/api/cron/daily-recommendations");
      const payload = (await response.json()) as { runId?: string; error?: string };
      setStatus(payload.error ?? `Cron demo generated ${payload.runId}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Leaf size={24} />
          </div>
          <div className="brand-text">
            <p className="eyebrow">Wellness prototype</p>
            <h1>NutriLife Agent</h1>
          </div>
        </div>
        <div className="status-pill" title="Current agent status">
          {isLoading ? <Loader2 size={16} className="spin" /> : <ShieldCheck size={16} />}
          <span>{status}</span>
        </div>
      </header>

      <section className="dashboard">
        <div className="control-band">
          <div className="mode-tabs" aria-label="App sections">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button className="tab-button" data-active={mode === tab.id} key={tab.id} onClick={() => setMode(tab.id)}>
                  <Icon size={18} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
          <div className="run-row">
            <p className="panel-copy">
              Daily loop: profile + context → nutrition priorities → evidence → menus → human-approved action.
            </p>
            <button className="primary-button" disabled={isLoading} onClick={generateRecommendation}>
              {isLoading ? <Loader2 size={18} /> : <Sparkles size={18} />}
              Generate today
            </button>
          </div>
        </div>

        <div className="grid-main">
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Today Signals</h2>
                <p className="panel-copy">Mock wearable, PM2.5, mood, workload, and sleep context.</p>
              </div>
              <button className="icon-button" title="Run Vercel cron endpoint manually" onClick={runDailyCron}>
                <CalendarClock size={18} />
              </button>
            </div>

            <div className="metric-grid">
              <div className="metric">
                <span className="metric-icon">
                  <Activity size={18} />
                </span>
                <strong>{dailyContext.pm25}</strong>
                <span>PM2.5 exposure</span>
              </div>
              <div className="metric">
                <span className="metric-icon">
                  <Moon size={18} />
                </span>
                <strong>{dailyContext.sleep.hours}h</strong>
                <span>Sleep quality {dailyContext.sleep.quality}/5</span>
              </div>
              <div className="metric">
                <span className="metric-icon">
                  <Bell size={18} />
                </span>
                <strong>{dailyContext.workLoad}/5</strong>
                <span>Workload signal</span>
              </div>
              <div className="metric">
                <span className="metric-icon">
                  <HeartPulse size={18} />
                </span>
                <strong>{dailyContext.wearable.stressScore}</strong>
                <span>Stress score</span>
              </div>
            </div>

            {recommendation?.safetyFlags.length ? (
              <div className="alert-list">
                {recommendation.safetyFlags.map((flag) => (
                  <div className="alert" data-severity={flag.severity} key={`${flag.label}-${flag.detail}`}>
                    <AlertTriangle size={17} />
                    <span>
                      <strong>{flag.label}: </strong>
                      {flag.detail}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="disclaimer">
              Wellness only. The demo never places real orders, books restaurants, starts navigation, or gives medical treatment advice.
            </div>
          </section>

          {mode === "profile" ? (
            <ProfilePanel
              profile={profile}
              setProfile={setProfile}
              conditionsText={conditionsText}
              medicationsText={medicationsText}
              allergiesText={allergiesText}
              setConditionsText={setConditionsText}
              setMedicationsText={setMedicationsText}
              setAllergiesText={setAllergiesText}
              saveProfile={() => saveProfile()}
            />
          ) : null}

          {mode === "checkin" ? (
            <CheckinPanel dailyContext={dailyContext} setDailyContext={setDailyContext} saveDailyContext={saveDailyContext} />
          ) : null}

          {mode === "recommend" ? <RecommendationPanel recommendation={recommendation} isLoading={isLoading} /> : null}

          {mode === "menu" ? (
            <MenuPanel
              recommendation={recommendation}
              selectedMenu={selectedMenu}
              selectedMenuId={selectedMenuId}
              setSelectedMenuId={setSelectedMenuId}
              intent={intent}
              setIntent={setIntent}
              actionPlan={actionPlan}
              generateActionPlan={generateActionPlan}
              isLoading={isLoading}
            />
          ) : null}

          {mode === "history" ? <HistoryPanel history={history} setRecommendation={setRecommendation} setMode={setMode} /> : null}
        </div>
      </section>

      <nav className="footer-nav" aria-label="Mobile sections">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button data-active={mode === tab.id} key={tab.id} onClick={() => setMode(tab.id)}>
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </nav>
    </main>
  );
}

function ProfilePanel({
  profile,
  setProfile,
  conditionsText,
  medicationsText,
  allergiesText,
  setConditionsText,
  setMedicationsText,
  setAllergiesText,
  saveProfile
}: {
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  conditionsText: string;
  medicationsText: string;
  allergiesText: string;
  setConditionsText: (value: string) => void;
  setMedicationsText: (value: string) => void;
  setAllergiesText: (value: string) => void;
  saveProfile: () => Promise<UserProfile>;
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Onboarding Profile</h2>
          <p className="panel-copy">Sensitive data stays minimal in the prototype and is ready for Supabase RLS.</p>
        </div>
        <Pill size={20} color="#0f766e" />
      </div>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="age">Age</label>
          <input
            id="age"
            type="number"
            min={13}
            max={120}
            value={profile.age}
            onChange={(event) => setProfile({ ...profile, age: Number(event.target.value) })}
          />
        </div>
        <div className="field">
          <label htmlFor="city">City</label>
          <input
            id="city"
            value={profile.location.city}
            onChange={(event) => setProfile({ ...profile, location: { ...profile.location, city: event.target.value } })}
          />
        </div>
        <div className="field">
          <label htmlFor="district">District</label>
          <input
            id="district"
            value={profile.location.district ?? ""}
            onChange={(event) => setProfile({ ...profile, location: { ...profile.location, district: event.target.value } })}
          />
        </div>
        <div className="field">
          <label htmlFor="diet">Diet style</label>
          <select
            id="diet"
            value={profile.dietPreference}
            onChange={(event) => setProfile({ ...profile, dietPreference: event.target.value as UserProfile["dietPreference"] })}
          >
            <option value="balanced">Balanced</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="halal">Halal</option>
            <option value="low_sodium">Low sodium</option>
            <option value="high_protein">High protein</option>
          </select>
        </div>
        <div className="field">
          <span className="field-label">Goals</span>
          <div className="chip-list">
            {profile.healthGoals.map((goal) => (
              <span className="chip" key={goal}>
                <SearchCheck size={13} />
                {goal}
              </span>
            ))}
          </div>
        </div>
        <div className="field field-wide">
          <label htmlFor="conditions">Conditions, comma separated</label>
          <textarea id="conditions" value={conditionsText} onChange={(event) => setConditionsText(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="medications">Medications</label>
          <textarea id="medications" value={medicationsText} onChange={(event) => setMedicationsText(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="allergies">Food allergies</label>
          <textarea id="allergies" value={allergiesText} onChange={(event) => setAllergiesText(event.target.value)} />
        </div>
        <label className="checkbox-line field-wide">
          <input
            type="checkbox"
            checked={profile.consentMemory}
            onChange={(event) => setProfile({ ...profile, consentMemory: event.target.checked })}
          />
          Allow consent-based personal memory for future recommendations.
        </label>
      </div>
      <button className="secondary-button" onClick={() => saveProfile()}>
        <ShieldCheck size={18} />
        Save profile
      </button>
    </section>
  );
}

function CheckinPanel({
  dailyContext,
  setDailyContext,
  saveDailyContext
}: {
  dailyContext: DailyContext;
  setDailyContext: (context: DailyContext) => void;
  saveDailyContext: () => Promise<void>;
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Today Check-in</h2>
          <p className="panel-copy">Tune the simulated daily signals before running the agent loop.</p>
        </div>
        <Activity size={20} color="#0f766e" />
      </div>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="pm25">PM2.5</label>
          <input
            id="pm25"
            type="number"
            value={dailyContext.pm25}
            onChange={(event) => setDailyContext({ ...dailyContext, pm25: Number(event.target.value) })}
          />
        </div>
        <div className="field">
          <label htmlFor="sleepHours">Sleep hours</label>
          <input
            id="sleepHours"
            type="number"
            step="0.1"
            value={dailyContext.sleep.hours}
            onChange={(event) =>
              setDailyContext({ ...dailyContext, sleep: { ...dailyContext.sleep, hours: Number(event.target.value) } })
            }
          />
        </div>
        <div className="field">
          <label htmlFor="sleepQuality">Sleep quality 1-5</label>
          <input
            id="sleepQuality"
            type="number"
            min={1}
            max={5}
            value={dailyContext.sleep.quality}
            onChange={(event) =>
              setDailyContext({ ...dailyContext, sleep: { ...dailyContext.sleep, quality: Number(event.target.value) } })
            }
          />
        </div>
        <div className="field">
          <label htmlFor="workLoad">Workload 1-5</label>
          <input
            id="workLoad"
            type="number"
            min={1}
            max={5}
            value={dailyContext.workLoad}
            onChange={(event) => setDailyContext({ ...dailyContext, workLoad: Number(event.target.value) })}
          />
        </div>
        <div className="field">
          <label htmlFor="energy">Energy 1-5</label>
          <input
            id="energy"
            type="number"
            min={1}
            max={5}
            value={dailyContext.mood.energy}
            onChange={(event) =>
              setDailyContext({ ...dailyContext, mood: { ...dailyContext.mood, energy: Number(event.target.value) } })
            }
          />
        </div>
        <div className="field">
          <label htmlFor="craving">Food preference today</label>
          <input
            id="craving"
            value={dailyContext.craving}
            onChange={(event) => setDailyContext({ ...dailyContext, craving: event.target.value })}
          />
        </div>
        <div className="field field-wide">
          <label htmlFor="voiceNote">Voice/mood note</label>
          <textarea
            id="voiceNote"
            value={dailyContext.mood.voiceNote ?? ""}
            onChange={(event) =>
              setDailyContext({ ...dailyContext, mood: { ...dailyContext.mood, voiceNote: event.target.value } })
            }
          />
        </div>
      </div>
      <button className="secondary-button" onClick={saveDailyContext}>
        <Activity size={18} />
        Save check-in
      </button>
    </section>
  );
}

function RecommendationPanel({ recommendation, isLoading }: { recommendation: RecommendationResult | null; isLoading: boolean }) {
  if (!recommendation) {
    return (
      <section className="recommendation-panel empty-state">
        <div>
          {isLoading ? <Loader2 size={34} /> : <Sparkles size={34} />}
          <h2 className="panel-title">AI Recommendation</h2>
          <p className="panel-copy">Generate today to see priorities, evidence, and menu candidates.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="recommendation-panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">AI Recommendation</h2>
          <p className="panel-copy">{recommendation.summary}</p>
        </div>
        <BookOpen size={20} color="#0f766e" />
      </div>

      <div className="priority-grid">
        {recommendation.priorities.map((priority) => (
          <article className="priority-card" key={priority.id}>
            <div className="priority-top">
              <strong>{priority.label}</strong>
              <span className="score">{formatPercent(priority.confidence)}</span>
            </div>
            <p>{priority.rationale}</p>
            <div className="chip-list">
              {priority.supportNutrients.slice(0, 4).map((nutrient) => (
                <span className="chip" key={nutrient}>
                  {nutrient}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <ul className="evidence-list">
        {recommendation.menuOptions[0]?.evidence.slice(0, 3).map((item) => (
          <li className="evidence-row" key={`${item.ingredient}-${item.citation.year}`}>
            <strong>
              {item.ingredient}: {item.activeCompounds.join(", ")}
            </strong>
            <span>{item.effect} </span>
            <a href={item.citation.url} target="_blank" rel="noreferrer">
              {item.citation.journal} {item.citation.year}
            </a>
          </li>
        ))}
      </ul>

      <div className="disclaimer">{recommendation.disclaimer}</div>
    </section>
  );
}

function MenuPanel({
  recommendation,
  selectedMenu,
  selectedMenuId,
  setSelectedMenuId,
  intent,
  setIntent,
  actionPlan,
  generateActionPlan,
  isLoading
}: {
  recommendation: RecommendationResult | null;
  selectedMenu?: MenuOption;
  selectedMenuId: string;
  setSelectedMenuId: (id: string) => void;
  intent: ActionIntent;
  setIntent: (intent: ActionIntent) => void;
  actionPlan: ActionPlan | null;
  generateActionPlan: (menu: MenuOption) => Promise<void>;
  isLoading: boolean;
}) {
  if (!recommendation) {
    return (
      <section className="panel empty-state">
        <div>
          <Utensils size={34} />
          <h2 className="panel-title">Menu Choice</h2>
          <p className="panel-copy">Run the recommendation loop before choosing a meal.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Menu Choice</h2>
          <p className="panel-copy">Every option shows nutrition, active compounds, evidence, and simulated availability.</p>
        </div>
        <ShoppingBasket size={20} color="#0f766e" />
      </div>

      <div className="menu-grid">
        {recommendation.menuOptions.map((menu) => (
          <article className="menu-card" data-selected={selectedMenuId === menu.id} key={menu.id}>
            <div className="menu-header">
              <div>
                <h3 className="menu-title">{menu.name}</h3>
                <p>{menu.description}</p>
              </div>
              <span className="fit-badge">{formatPercent(menu.dailyFitScore)}</span>
            </div>
            <NutritionBars menu={menu} />
            <div className="chip-list">
              {menu.activeCompounds.slice(0, 5).map((compound) => (
                <span className="chip" key={compound}>
                  {compound}
                </span>
              ))}
            </div>
            <button className="secondary-button" onClick={() => setSelectedMenuId(menu.id)}>
              Select
              <ChevronRight size={16} />
            </button>
          </article>
        ))}
      </div>

      {selectedMenu ? (
        <>
          <div className="intent-row">
            {(["dine_in", "cook", "delivery"] as ActionIntent[]).map((item) => {
              const Icon = intentCopy[item].icon;
              return (
                <button className="intent-button" data-active={intent === item} key={item} onClick={() => setIntent(item)}>
                  <Icon size={16} />
                  {intentCopy[item].label}
                </button>
              );
            })}
          </div>
          <button className="primary-button" disabled={isLoading} onClick={() => generateActionPlan(selectedMenu)}>
            {isLoading ? <Loader2 size={18} /> : <PackageCheck size={18} />}
            Create action plan
          </button>
        </>
      ) : null}

      {actionPlan ? (
        <div className="action-panel">
          <h3 className="panel-title">{actionPlan.title}</h3>
          <p>{actionPlan.simulationLabel}</p>
          <ul className="steps-list">
            {actionPlan.steps.map((step, index) => (
              <li key={step}>
                <span>{index + 1}</span>
                {step}
              </li>
            ))}
          </ul>
          <div className="chip-list">
            <span className="chip">{actionPlan.costRange}</span>
            <span className="chip">{actionPlan.estimatedTimeMinutes} min</span>
            {actionPlan.route ? <span className="chip">ETA {actionPlan.route.etaMinutes} min</span> : null}
            {actionPlan.delivery ? <span className="chip">{actionPlan.delivery.provider}</span> : null}
            {actionPlan.grocery ? <span className="chip">{actionPlan.grocery.store}</span> : null}
          </div>
          <div className="disclaimer">{actionPlan.safetyNotes.join(" ")}</div>
        </div>
      ) : null}
    </section>
  );
}

function NutritionBars({ menu }: { menu: MenuOption }) {
  return (
    <div className="nutrition-bars" aria-label={`Nutrition facts for ${menu.name}`}>
      <div className="bar-line">
        <span>Protein</span>
        <div className="bar" data-kind="protein">
          <span style={{ width: `${Math.min(100, menu.nutritionFacts.protein * 3)}%` }} />
        </div>
        <span>{menu.nutritionFacts.protein}g</span>
      </div>
      <div className="bar-line">
        <span>Fiber</span>
        <div className="bar" data-kind="fiber">
          <span style={{ width: `${Math.min(100, menu.nutritionFacts.fiber * 7)}%` }} />
        </div>
        <span>{menu.nutritionFacts.fiber}g</span>
      </div>
      <div className="bar-line">
        <span>Sodium</span>
        <div className="bar" data-kind="sodium">
          <span style={{ width: `${Math.min(100, menu.nutritionFacts.sodiumMg / 10)}%` }} />
        </div>
        <span>{menu.nutritionFacts.sodiumMg}</span>
      </div>
    </div>
  );
}

function HistoryPanel({
  history,
  setRecommendation,
  setMode
}: {
  history: RecommendationResult[];
  setRecommendation: (recommendation: RecommendationResult) => void;
  setMode: (mode: Mode) => void;
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">History</h2>
          <p className="panel-copy">Recent prototype runs are kept in browser state for demo review.</p>
        </div>
        <History size={20} color="#0f766e" />
      </div>
      <div className="history-grid">
        {history.length === 0 ? <p className="panel-copy">No completed runs yet.</p> : null}
        {history.map((item) => (
          <button
            className="history-item"
            key={item.runId}
            onClick={() => {
              setRecommendation(item);
              setMode("recommend");
            }}
          >
            <strong>{new Date(item.createdAt).toLocaleString()}</strong>
            <p>{item.summary}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
