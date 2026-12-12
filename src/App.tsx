import { useEffect, useState } from "react";
import "./App.css";
import Calendar from "./components/calendar/Calendar";
import Header from "./components/header/Header";
import Picker from "./components/picker/Picker";
import Medicines from "./components/medicines/Medicines";
import { MONTH_NAMES } from "./utils/calendar";
import { MEAL_OPTIONS, formatTiming } from "./types/Medicine";
import type { Meal, Medicine, MedicineDraft } from "./types/Medicine";

const STORAGE_KEY = "medicine-calendar:v3";
const LEGACY_STORAGE_KEY = "medicine-calendar:v2";

const normalizeOffset = (draft: MedicineDraft): number =>
  draft.relation === "with"
    ? 0
    : Math.min(1440, Math.max(0, Math.trunc(draft.offsetMinutes) || 0));
const VALID_MEALS = new Set<string>(MEAL_OPTIONS.map((meal) => meal.id));

type Theme = "light" | "dark";

type StoredState = {
  medicines: Medicine[];
  ticks: Record<string, boolean>;
  year: number;
  month: number;
};

/** Parse and validate anything previously saved, falling back to defaults. */
const loadStoredState = (): StoredState => {
  const now = new Date();
  const fallback: StoredState = {
    medicines: [],
    ticks: {},
    year: now.getFullYear(),
    month: now.getMonth(),
  };

  try {
    // v2 save data has no offsetMinutes and no "with" relation; it is
    // migrated below by defaulting the offset to 0.
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return fallback;
    }
    const data = parsed as Record<string, unknown>;

    const medicines: Medicine[] = (
      Array.isArray(data.medicines) ? data.medicines : []
    ).flatMap((item): Medicine[] => {
      if (typeof item !== "object" || item === null) {
        return [];
      }
      const medicine = item as Record<string, unknown>;
      if (
        typeof medicine.id !== "string" ||
        typeof medicine.name !== "string" ||
        medicine.name.trim() === "" ||
        (medicine.relation !== "before" &&
          medicine.relation !== "with" &&
          medicine.relation !== "after")
      ) {
        return [];
      }
      const selected = (Array.isArray(medicine.meals) ? medicine.meals : []).filter(
        (meal): meal is Meal => typeof meal === "string" && VALID_MEALS.has(meal),
      );
      const meals = MEAL_OPTIONS.map((option) => option.id).filter((id) =>
        selected.includes(id),
      );
      if (meals.length === 0) {
        return [];
      }
      const offsetMinutes =
        medicine.relation === "with"
          ? 0
          : typeof medicine.offsetMinutes === "number" &&
              Number.isFinite(medicine.offsetMinutes)
            ? Math.min(1440, Math.max(0, Math.trunc(medicine.offsetMinutes)))
            : 0;
      return [
        {
          id: medicine.id,
          name: medicine.name,
          relation: medicine.relation,
          offsetMinutes,
          meals,
        },
      ];
    });

    const ticksRaw =
      typeof data.ticks === "object" && data.ticks !== null && !Array.isArray(data.ticks)
        ? (data.ticks as Record<string, unknown>)
        : {};
    const ticks: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(ticksRaw)) {
      if (value === true) {
        ticks[key] = true;
      }
    }

    const year =
      typeof data.year === "number" && Number.isInteger(data.year)
        ? data.year
        : fallback.year;
    const month =
      typeof data.month === "number" &&
      Number.isInteger(data.month) &&
      data.month >= 0 &&
      data.month <= 11
        ? data.month
        : fallback.month;

    return { medicines, ticks, year, month };
  } catch {
    return fallback;
  }
};

const createMedicineId = (): string =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function App() {
  const [initialState] = useState(loadStoredState);
  const [medicines, setMedicines] = useState<Medicine[]>(initialState.medicines);
  const [ticks, setTicks] = useState<Record<string, boolean>>(initialState.ticks);
  const [year, setYear] = useState(initialState.year);
  const [month, setMonth] = useState(initialState.month);
  // Initialised from the data-theme attribute set before first paint
  // (see index.html), then kept in sync and persisted by the effect below.
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("medicine-calendar:theme", theme);
    } catch {
      // Storage unavailable; theme still applies for this session.
    }
  }, [theme]);

  const handleToggleTheme = () =>
    setTheme((previous) => (previous === "dark" ? "light" : "dark"));

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ medicines, ticks, year, month }),
      );
    } catch {
      // Storage can be unavailable (e.g. private browsing); the calendar
      // still works for the current session without persistence.
    }
  }, [medicines, ticks, year, month]);

  const validateMedicine = (
    draft: MedicineDraft,
    excludeId?: string,
  ): string | null => {
    const name = draft.name.trim();
    if (name === "") {
      return "Enter a medicine name.";
    }
    if (draft.meals.length === 0) {
      return "Select at least one meal time.";
    }
    const duplicate = medicines.some(
      (medicine) =>
        medicine.id !== excludeId &&
        medicine.relation === draft.relation &&
        medicine.name.trim().toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) {
      return `"${name}" is already added (${formatTiming(draft.relation, normalizeOffset(draft))}).`;
    }
    return null;
  };

  const handleAddMedicine = (draft: MedicineDraft): string | null => {
    const error = validateMedicine(draft);
    if (error) {
      return error;
    }
    setMedicines((previous) => [
      ...previous,
      {
        id: createMedicineId(),
        name: draft.name.trim(),
        relation: draft.relation,
        offsetMinutes: normalizeOffset(draft),
        meals: draft.meals,
      },
    ]);
    return null;
  };

  const handleUpdateMedicine = (
    id: string,
    draft: MedicineDraft,
  ): string | null => {
    const error = validateMedicine(draft, id);
    if (error) {
      return error;
    }
    setMedicines((previous) =>
      previous.map((medicine) =>
        medicine.id === id
          ? {
              ...medicine,
              ...draft,
              name: draft.name.trim(),
              offsetMinutes: normalizeOffset(draft),
            }
          : medicine,
      ),
    );
    return null;
  };

  const handleDeleteMedicine = (id: string) => {
    setMedicines((previous) => previous.filter((medicine) => medicine.id !== id));
    setTicks((previous) => {
      const next = { ...previous };
      for (const key of Object.keys(next)) {
        if (key.endsWith(`|${id}`)) {
          delete next[key];
        }
      }
      return next;
    });
  };

  const handleToggleTick = (key: string) => {
    setTicks((previous) => {
      const next = { ...previous };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = true;
      }
      return next;
    });
  };

  const handleDateChange = (newYear: number, newMonth: number) => {
    setYear(newYear);
    setMonth(newMonth);
  };

  return (
    <div className="device">
      <span className="device-screw device-screw--tl" aria-hidden="true" />
      <span className="device-screw device-screw--tr" aria-hidden="true" />
      <span className="device-screw device-screw--bl" aria-hidden="true" />
      <span className="device-screw device-screw--br" aria-hidden="true" />
      <Header theme={theme} onToggleTheme={handleToggleTheme}></Header>
      <main className="row">
        <div id="medicine-displays" className="row">
          <Medicines
            medicines={medicines}
            onAdd={handleAddMedicine}
            onUpdate={handleUpdateMedicine}
            onDelete={handleDeleteMedicine}
          ></Medicines>
        </div>
        <Picker
          year={year}
          month={month}
          onDateChange={handleDateChange}
        ></Picker>
        <div className="print-action screen-only">
          <p className="print-action__hint">
            {medicines.length === 0
              ? "Add a medicine above, then print this month."
              : `Ready — ${MONTH_NAMES[month]} ${year}`}
          </p>
          <button
            type="button"
            className="print-button print-button--primary"
            onClick={() => window.print()}
            disabled={medicines.length === 0}
            title={medicines.length === 0 ? "Add at least one medicine first" : undefined}
          >
            Print calendar
          </button>
        </div>
        <Calendar
          year={year}
          month={month}
          medicines={medicines}
          ticks={ticks}
          onToggleTick={handleToggleTick}
        ></Calendar>
      </main>
    </div>
  );
}

export default App;
