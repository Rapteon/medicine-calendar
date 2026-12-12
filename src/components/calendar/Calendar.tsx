import { Fragment } from "react";
import { MEAL_OPTIONS, formatTiming, formatTimingShort } from "../../types/Medicine";
import type { Meal, Medicine } from "../../types/Medicine";
import { MONTH_NAMES, WEEKDAY_NAMES, getDaysInMonth } from "../../utils/calendar";

type CalendarProps = {
  year: number;
  month: number;
  medicines: Medicine[];
  ticks: Record<string, boolean>;
  onToggleTick: (key: string) => void;
};

const tickKey = (
  year: number,
  month: number,
  day: number,
  mealId: string,
  medicineId: string,
): string => `${year}-${month + 1}-${day}|${mealId}|${medicineId}`;

const RELATION_ORDER: Record<Medicine["relation"], number> = {
  before: 0,
  with: 1,
  after: 2,
};

/** Intake order within a meal: earliest "before" offsets first, then with-food, then "after" soonest-first. */
const byIntakeOrder = (a: Medicine, b: Medicine): number => {
  const relationDelta = RELATION_ORDER[a.relation] - RELATION_ORDER[b.relation];
  if (relationDelta !== 0) {
    return relationDelta;
  }
  return a.relation === "before"
    ? b.offsetMinutes - a.offsetMinutes
    : a.offsetMinutes - b.offsetMinutes;
};

const scheduleForMeal = (medicines: Medicine[], mealId: Meal): Medicine[] =>
  medicines.filter((medicine) => medicine.meals.includes(mealId)).sort(byIntakeOrder);

const Calendar = ({ year, month, medicines, ticks, onToggleTick }: CalendarProps) => {
  const scheduleByMeal = MEAL_OPTIONS.map((meal) => ({
    ...meal,
    medicines: scheduleForMeal(medicines, meal.id),
  }));

  const days = Array.from({ length: getDaysInMonth(year, month) }, (_, index) => index + 1);
  const today = new Date();
  const matchesToday = (day: number): boolean =>
    today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;

  if (medicines.length === 0) {
    return (
      <p className="calendar__empty">
        Add a medicine above to see the calendar for {MONTH_NAMES[month]} {year}.
      </p>
    );
  }

  return (
    <>
      <h2 className="screen-only calendar__heading">
        {MONTH_NAMES[month]} {year}
      </h2>
      <div className="print-only calendar__print-header">
        <h2>
          {MONTH_NAMES[month]} {year} — Medicine Calendar
        </h2>
        <p>Tick the box for each medicine after taking it.</p>
        <ul>
          {scheduleByMeal.map((meal) => (
            <li key={meal.id}>
              <strong>{meal.label}:</strong>{" "}
              {meal.medicines.length === 0
                ? "—"
                : meal.medicines
                    .map(
                      (medicine) =>
                        `${medicine.name} (${formatTimingShort(medicine.relation, medicine.offsetMinutes)})`,
                    )
                    .join(", ")}
            </li>
          ))}
        </ul>
      </div>

      {/* Screen layout: one row per day, one column per meal. */}
      <div className="screen-only">
        <table className="calendar">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Day</th>
              {MEAL_OPTIONS.map((meal) => (
                <th scope="col" key={meal.id}>
                  {meal.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((day) => {
              const dateLabel = `${MONTH_NAMES[month]} ${day}`;
              const weekday = WEEKDAY_NAMES[new Date(year, month, day).getDay()];
              const isToday = matchesToday(day);
              return (
                <tr key={dateLabel} className={isToday ? "calendar__row--today" : undefined}>
                  <th
                    scope="row"
                    className={
                      isToday ? "calendar__date calendar__date--today" : "calendar__date"
                    }
                  >
                    {dateLabel}
                  </th>
                  <td className="calendar__day">{weekday}</td>
                  {scheduleByMeal.map((meal) => (
                    <td key={meal.id} className="calendar__meal-cell">
                      {meal.medicines.length === 0 ? (
                        <span className="calendar__empty-meal">—</span>
                      ) : (
                        <ul className="meal-entry-list">
                          {meal.medicines.map((medicine) => {
                            const key = tickKey(year, month, day, meal.id, medicine.id);
                            const ticked = Boolean(ticks[key]);
                            return (
                              <li key={medicine.id}>
                                <button
                                  type="button"
                                  className={
                                    ticked ? "meal-entry meal-entry--ticked" : "meal-entry"
                                  }
                                  aria-pressed={ticked}
                                  aria-label={`${ticked ? "Unmark" : "Mark"} ${medicine.name} as ${ticked ? "not taken" : "taken"} at ${meal.label.toLowerCase()} on ${dateLabel} (${formatTiming(medicine.relation, medicine.offsetMinutes)})`}
                                  onClick={() => onToggleTick(key)}
                                >
                                  <span className="meal-entry__check" aria-hidden="true">
                                    {ticked ? "☑" : "☐"}
                                  </span>{" "}
                                  <span className="meal-entry__name">{medicine.name}</span>{" "}
                                  <span className="meal-entry__timing">
                                    {formatTimingShort(
                                      medicine.relation,
                                      medicine.offsetMinutes,
                                    )}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Print layout: one row per medicine and meal, one column per day,
          which fits a single A4 landscape sheet at a readable size. */}
      <table className="print-calendar print-only" aria-hidden="true">
        <thead>
          <tr>
            <th scope="col">Medicine</th>
            {days.map((day) => (
              <th
                scope="col"
                key={day}
                className={matchesToday(day) ? "print-calendar__today" : undefined}
              >
                {day}
                <span className="print-calendar__weekday">
                  {WEEKDAY_NAMES[new Date(year, month, day).getDay()].slice(0, 2)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {scheduleByMeal.map((meal) =>
            meal.medicines.length === 0 ? null : (
              <Fragment key={meal.id}>
                <tr className="print-calendar__meal-header">
                  <th scope="colgroup" colSpan={days.length + 1}>
                    {meal.label}
                  </th>
                </tr>
                {meal.medicines.map((medicine) => (
                  <tr key={medicine.id}>
                    <th scope="row" className="print-calendar__med">
                      {medicine.name}
                      <span className="print-calendar__timing">
                        {formatTimingShort(medicine.relation, medicine.offsetMinutes)}
                      </span>
                    </th>
                    {days.map((day) => {
                      const ticked = Boolean(
                        ticks[tickKey(year, month, day, meal.id, medicine.id)],
                      );
                      return (
                        <td
                          key={day}
                          className={
                            matchesToday(day) ? "print-calendar__today" : undefined
                          }
                        >
                          <span className="print-calendar__tick">
                            {ticked ? "☑" : "☐"}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </Fragment>
            ),
          )}
        </tbody>
      </table>
    </>
  );
};

export default Calendar;
