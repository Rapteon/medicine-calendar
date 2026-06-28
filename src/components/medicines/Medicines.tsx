import { useState } from "react";

const Medicines = ({ title, onChange }) => {
  const [meds, setMeds] = useState(new Set());
  const [medicineName, setMedicineName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(medicineName);
    const newMeds = new Set(meds);
    newMeds.add(medicineName);
    setMeds(newMeds);
    onChange([...newMeds.values()]);
  };

  return (
    <form className="medicine-form col" onSubmit={handleSubmit}>
      <p className="font-regular">{title}</p>
      <fieldset>
        <label htmlFor="medicine-input">Add </label>
        <input
          id="medicine-input"
          type="text"
          placeholder="Dolo 650"
          onChange={(e) => setMedicineName(e.target.value)}
        />
        <button type="submit">Add</button>
      </fieldset>
      <fieldset>
        <div className="medicines__list">
          {[...meds].map((med: string) => {
            return (
              <span className="medicine__display" key={med}>
                {med}
              </span>
            );
          })}
        </div>
      </fieldset>
    </form>
  );
};

export default Medicines;
