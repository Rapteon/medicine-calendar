import { MONTH_NAMES, shiftMonth } from "../../utils/calendar";

type PickerProps = {
  year: number;
  month: number;
  onDateChange: (year: number, month: number) => void;
};

const Picker = ({ year, month, onDateChange }: PickerProps) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 16 }, (_, index) => currentYear - 5 + index);
  if (!years.includes(year)) {
    years.push(year);
    years.sort((a, b) => a - b);
  }

  const moveByMonth = (delta: number) => {
    const next = shiftMonth(year, month, delta);
    onDateChange(next.year, next.month);
  };

  const goToCurrentMonth = () => {
    const now = new Date();
    onDateChange(now.getFullYear(), now.getMonth());
  };

  return (
    <form id="picker-display" onSubmit={(event) => event.preventDefault()}>
      <p className="font-regular">Select year and month</p>
      <fieldset>
        <div className="col">
          <label htmlFor="picker-year-select">Year</label>
          <select
            name="year"
            id="picker-year-select"
            value={year}
            onChange={(event) => onDateChange(Number(event.target.value), month)}
          >
            {years.map((optionYear) => (
              <option key={optionYear} value={optionYear}>
                {optionYear}
              </option>
            ))}
          </select>
        </div>
        <div className="col">
          <label htmlFor="picker-month-select">Month</label>
          <select
            name="month"
            id="picker-month-select"
            value={month}
            onChange={(event) => onDateChange(year, Number(event.target.value))}
          >
            {MONTH_NAMES.map((name, index) => (
              <option key={name} value={index}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </fieldset>
      <fieldset className="picker-nav">
        <button type="button" onClick={() => moveByMonth(-1)}>
          Previous month
        </button>
        <button type="button" onClick={goToCurrentMonth}>
          Current month
        </button>
        <button type="button" onClick={() => moveByMonth(1)}>
          Next month
        </button>
      </fieldset>
    </form>
  );
};

export default Picker;
