import { useId, useState } from "react";
import type { FormEvent } from "react";
import { MEAL_OPTIONS, OFFSET_PRESET_MINUTES, formatTiming } from "../../types/Medicine";
import type { FoodRelation, Meal, Medicine, MedicineDraft } from "../../types/Medicine";

type MedicinesProps = {
  medicines: Medicine[];
  onAdd: (draft: MedicineDraft) => string | null;
  onUpdate: (id: string, draft: MedicineDraft) => string | null;
  onDelete: (id: string) => void;
};

const ALL_MEALS: Meal[] = MEAL_OPTIONS.map((option) => option.id);

const toggleMeal = (meals: Meal[], meal: Meal): Meal[] => {
  const selected = new Set(meals);
  if (selected.has(meal)) {
    selected.delete(meal);
  } else {
    selected.add(meal);
  }
  return ALL_MEALS.filter((id) => selected.has(id));
};

const mealLabels = (meals: Meal[]): string =>
  MEAL_OPTIONS.filter((option) => meals.includes(option.id))
    .map((option) => option.label)
    .join(", ");

// Display groups for the medicine list, in intake order. Grouping here is
// only a reading aid; a medicine's timing is an editable attribute, not a
// place it lives, so there is a single add form for all medicines.
const GROUPS: Array<{ relation: FoodRelation; label: string }> = [
  { relation: "before", label: "Before food" },
  { relation: "with", label: "With food" },
  { relation: "after", label: "After food" },
];

const medicinesInGroup = (medicines: Medicine[], relation: FoodRelation): Medicine[] =>
  medicines
    .filter((medicine) => medicine.relation === relation)
    .sort((a, b) =>
      relation === "before"
        ? b.offsetMinutes - a.offsetMinutes
        : a.offsetMinutes - b.offsetMinutes,
    );

type OffsetControlsProps = {
  id: string;
  direction: "before" | "after";
  value: number;
  onChange: (minutes: number) => void;
};

/** Preset offsets (immediately, 15, 30, ... minutes) plus a custom minutes input. */
const OffsetControls = ({ id, direction, value, onChange }: OffsetControlsProps) => {
  const [isCustom, setIsCustom] = useState(!OFFSET_PRESET_MINUTES.includes(value));
  const [customText, setCustomText] = useState(String(value));

  return (
    <>
      <label htmlFor={id}>
        {direction === "before" ? "Minutes before food" : "Minutes after food"}{" "}
      </label>
      <select
        id={id}
        value={isCustom ? "custom" : String(value)}
        onChange={(event) => {
          if (event.target.value === "custom") {
            const fallback = value || 30;
            setIsCustom(true);
            setCustomText(String(fallback));
            onChange(fallback);
          } else {
            setIsCustom(false);
            onChange(Number(event.target.value));
          }
        }}
      >
        {OFFSET_PRESET_MINUTES.map((minutes) => (
          <option key={minutes} value={minutes}>
            {minutes === 0 ? "Immediately" : `${minutes} minutes`}
          </option>
        ))}
        <option value="custom">Custom…</option>
      </select>
      {isCustom && (
        <>
          {" "}
          <input
            aria-label={`Custom minutes ${direction} food`}
            type="number"
            min={0}
            max={1440}
            step={5}
            value={customText}
            onChange={(event) => {
              setCustomText(event.target.value);
              const parsed = Number.parseInt(event.target.value, 10);
              if (!Number.isNaN(parsed)) {
                onChange(Math.min(1440, Math.max(0, parsed)));
              }
            }}
          />{" "}
          minutes
        </>
      )}
    </>
  );
};

const RelationSelect = ({
  id,
  value,
  onChange,
}: {
  id: string;
  value: FoodRelation;
  onChange: (relation: FoodRelation) => void;
}) => (
  <label htmlFor={id}>
    Timing{" "}
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value as FoodRelation)}
    >
      <option value="before">Before food</option>
      <option value="with">With food</option>
      <option value="after">After food</option>
    </select>
  </label>
);

const Medicines = ({ medicines, onAdd, onUpdate, onDelete }: MedicinesProps) => {
  const uid = useId();
  const [newName, setNewName] = useState("");
  const [newMeals, setNewMeals] = useState<Meal[]>(ALL_MEALS);
  const [newRelation, setNewRelation] = useState<FoodRelation>("before");
  const [newOffset, setNewOffset] = useState(0);
  const [addError, setAddError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editMeals, setEditMeals] = useState<Meal[]>(ALL_MEALS);
  const [editRelation, setEditRelation] = useState<FoodRelation>("before");
  const [editOffset, setEditOffset] = useState(0);
  const [editError, setEditError] = useState<string | null>(null);

  const renderMealCheckboxes = (
    selected: Meal[],
    onToggle: (meal: Meal) => void,
    idPrefix: string,
  ) => (
    <fieldset>
      <legend>Meals</legend>
      {MEAL_OPTIONS.map(({ id, label }) => (
        <label key={id} htmlFor={`${idPrefix}-${id}`}>
          <input
            id={`${idPrefix}-${id}`}
            type="checkbox"
            checked={selected.includes(id)}
            onChange={() => onToggle(id)}
          />{" "}
          {label}
        </label>
      ))}
    </fieldset>
  );

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = onAdd({
      name: newName.trim(),
      relation: newRelation,
      offsetMinutes: newRelation === "with" ? 0 : newOffset,
      meals: newMeals,
    });
    if (error) {
      setAddError(error);
      return;
    }
    setAddError(null);
    setNewName("");
  };

  const startEdit = (medicine: Medicine) => {
    setEditingId(medicine.id);
    setEditName(medicine.name);
    setEditMeals(medicine.meals);
    setEditRelation(medicine.relation);
    setEditOffset(medicine.offsetMinutes);
    setEditError(null);
  };

  const handleEditSubmit = (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    const error = onUpdate(id, {
      name: editName.trim(),
      relation: editRelation,
      offsetMinutes: editRelation === "with" ? 0 : editOffset,
      meals: editMeals,
    });
    if (error) {
      setEditError(error);
      return;
    }
    setEditingId(null);
    setEditError(null);
  };

  const handleDelete = (medicine: Medicine) => {
    if (!window.confirm(`Delete "${medicine.name}"?`)) {
      return;
    }
    if (editingId === medicine.id) {
      setEditingId(null);
    }
    onDelete(medicine.id);
  };

  const handleNewRelationChange = (relation: FoodRelation) => {
    setNewRelation(relation);
    if (relation === "with") {
      setNewOffset(0);
    }
  };

  const handleEditRelationChange = (relation: FoodRelation) => {
    setEditRelation(relation);
    if (relation === "with") {
      setEditOffset(0);
    }
  };

  return (
    <div className="medicine-form col">
      <p className="font-regular">Medicines</p>
      <form onSubmit={handleAdd}>
        <fieldset>
          <label htmlFor={`${uid}-new-name`}>Add </label>
          <input
            id={`${uid}-new-name`}
            type="text"
            placeholder="Dolo 650"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
          />{" "}
          <RelationSelect
            id={`${uid}-new-relation`}
            value={newRelation}
            onChange={handleNewRelationChange}
          />{" "}
          {newRelation !== "with" && (
            <OffsetControls
              id={`${uid}-new-offset`}
              direction={newRelation}
              value={newOffset}
              onChange={setNewOffset}
            />
          )}{" "}
          <button type="submit">Add</button>
        </fieldset>
        {renderMealCheckboxes(
          newMeals,
          (meal) => setNewMeals((previous) => toggleMeal(previous, meal)),
          `${uid}-new-meal`,
        )}
        {addError && (
          <p role="alert" className="medicine-form__error">
            {addError}
          </p>
        )}
      </form>
      <fieldset>
        {medicines.length === 0 && <p>No medicines yet.</p>}
        {GROUPS.map(({ relation, label }) => {
          const groupMeds = medicinesInGroup(medicines, relation);
          if (groupMeds.length === 0) {
            return null;
          }
          return (
            <div key={relation}>
              <h3 className="medicines__group-title">{label}</h3>
              <ul className="medicines__list">
                {groupMeds.map((medicine) =>
                  editingId === medicine.id ? (
                    <li key={medicine.id}>
                      <form onSubmit={(event) => handleEditSubmit(event, medicine.id)}>
                        <label htmlFor={`${uid}-edit-name`}>
                          Name{" "}
                          <input
                            id={`${uid}-edit-name`}
                            type="text"
                            value={editName}
                            autoFocus
                            onChange={(event) => setEditName(event.target.value)}
                          />
                        </label>{" "}
                        <RelationSelect
                          id={`${uid}-edit-relation`}
                          value={editRelation}
                          onChange={handleEditRelationChange}
                        />{" "}
                        {editRelation !== "with" && (
                          <OffsetControls
                            id={`${uid}-edit-offset`}
                            direction={editRelation}
                            value={editOffset}
                            onChange={setEditOffset}
                          />
                        )}
                        {renderMealCheckboxes(
                          editMeals,
                          (meal) => setEditMeals((previous) => toggleMeal(previous, meal)),
                          `${uid}-edit-meal`,
                        )}
                        {editError && (
                          <p role="alert" className="medicine-form__error">
                            {editError}
                          </p>
                        )}
                        <button type="submit">Save</button>{" "}
                        <button type="button" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                      </form>
                    </li>
                  ) : (
                    <li key={medicine.id} className="medicine__item">
                      <span className="medicine__display">{medicine.name}</span>
                      <span className="medicine__meals">
                        {formatTiming(medicine.relation, medicine.offsetMinutes)}
                      </span>
                      <span className="medicine__meals">{mealLabels(medicine.meals)}</span>
                      <button type="button" onClick={() => startEdit(medicine)}>
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(medicine)}>
                        Delete
                      </button>
                    </li>
                  ),
                )}
              </ul>
            </div>
          );
        })}
      </fieldset>
    </div>
  );
};

export default Medicines;
