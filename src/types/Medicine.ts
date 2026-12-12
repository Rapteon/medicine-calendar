type Meal = "breakfast" | "lunch" | "dinner";
/** When a medicine is taken relative to a meal. "with" means at the meal itself. */
type FoodRelation = "before" | "with" | "after";

interface Medicine {
  id: string;
  name: string;
  relation: FoodRelation;
  /**
   * Minutes before ("before") or after ("after") the meal; 0 means
   * immediately before/after. Always 0 for "with" medicines.
   */
  offsetMinutes: number;
  meals: Meal[];
}

type MedicineDraft = Omit<Medicine, "id">;

const MEAL_OPTIONS: ReadonlyArray<{ id: Meal; label: string }> = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
];

const OFFSET_PRESET_MINUTES: ReadonlyArray<number> = [0, 15, 30, 45, 60, 90, 120];

const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const hourText = hours === 1 ? "1 hr" : `${hours} hrs`;
  return rest === 0 ? hourText : `${hourText} ${rest} min`;
};

/** e.g. "30 min before food", "Immediately after food", "With food". */
const formatTiming = (relation: FoodRelation, offsetMinutes: number): string => {
  if (relation === "with") {
    return "With food";
  }
  if (offsetMinutes <= 0) {
    return relation === "before" ? "Immediately before food" : "Immediately after food";
  }
  return `${formatDuration(offsetMinutes)} ${relation} food`;
};

/** Compact timing for use inside a meal cell, where the meal is already known: "30 min before", "with food". */
const formatTimingShort = (relation: FoodRelation, offsetMinutes: number): string => {
  if (relation === "with") {
    return "with food";
  }
  if (offsetMinutes <= 0) {
    return relation === "before" ? "immediately before" : "immediately after";
  }
  return `${formatDuration(offsetMinutes)} ${relation}`;
};

export type { FoodRelation, Meal, Medicine, MedicineDraft };
export { MEAL_OPTIONS, OFFSET_PRESET_MINUTES, formatTiming, formatTimingShort };
