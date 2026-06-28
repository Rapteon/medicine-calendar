import React from "react";

type CalendarProps = {
  year: number;
  month: number;
  beforeFoodMeds: Array<string>;
  afterFoodMeds: Array<string>;
};

const isLeapYear = (year: number) => {
  return year % 100 === 0 ? year % 400 === 0 : year % 4 === 0;
};

const getDates = (year, month) => {
  const MONTHS = {
    0: {
      name: "January",
      dayCount: 31,
    },
    1: {
      name: "February",
      dayCount: 28,
    },
    2: {
      name: "March",
      dayCount: 31,
    },
    3: {
      name: "April",
      dayCount: 30,
    },
    4: {
      name: "May",
      dayCount: 31,
    },
    5: {
      name: "June",
      dayCount: 30,
    },
    6: {
      name: "July",
      dayCount: 31,
    },
    7: {
      name: "August",
      dayCount: 31,
    },
    8: {
      name: "September",
      dayCount: 30,
    },
    9: {
      name: "October",
      dayCount: 31,
    },
    10: {
      name: "November",
      dayCount: 30,
    },
    11: {
      name: "December",
      dayCount: 31,
    },
  };
  const results = [];
  let selectedMonth = MONTHS[month];
  if (month == 1 && isLeapYear(year)) {
    selectedMonth = { ...selectedMonth, dayCount: selectedMonth.dayCount + 1 };
  }
  for (let i = 1; i <= selectedMonth.dayCount; i++) {
    results.push(`${MONTHS[month].name} ${i}`);
  }
  return results;
};
const Calendar = (props: CalendarProps) => {
  const { year, month, beforeFoodMeds, afterFoodMeds } = props;
  const dates = getDates(year, month);
  const FOOD_TIMES = ["Breakfast", "Lunch", "Dinner"];
  return (
    <table className="row">
      <thead>
        <tr>
          <th scope="col" rowSpan={4}>
            Date
          </th>
          <th scope="col" rowSpan={4}>
            Timing
          </th>
          <th
            scope="col"
            colSpan={beforeFoodMeds.length + afterFoodMeds.length}
          >
            Medicine
          </th>
        </tr>
        <tr>
          <th scope="col" colSpan={beforeFoodMeds.length}>
            Before
          </th>
          <th scope="col" colSpan={afterFoodMeds.length}>
            After
          </th>
        </tr>
        <tr>
          {beforeFoodMeds.concat(afterFoodMeds).map((med, index) => (
            <td key={`${med}-${index}`}>{med}</td>
          ))}
        </tr>
      </thead>
      <tbody>
        {dates.map((date) => (
          <React.Fragment key={date}>
            <tr>
              <td className="cell-border font-heavy" scope="row" rowSpan={3}>
                {date}
              </td>
              <td className="font-light">{FOOD_TIMES[0]}</td>
              {beforeFoodMeds.concat(afterFoodMeds).map((medicine, index) => (
                <td
                  className="cell-border"
                  key={`${date}-${medicine}-${index}`}
                ></td>
              ))}
            </tr>
            <tr>
              <td className="font-light">{FOOD_TIMES[1]}</td>
              {beforeFoodMeds.concat(afterFoodMeds).map((medicine, index) => (
                <td
                  className="cell-border"
                  key={`${date}-${medicine}-${index}`}
                ></td>
              ))}
            </tr>
            <tr>
              <td className="font-light">{FOOD_TIMES[2]}</td>
              {beforeFoodMeds.concat(afterFoodMeds).map((medicine, index) => (
                <td
                  className="cell-border"
                  key={`${date}-${medicine}-${index}`}
                ></td>
              ))}
            </tr>
          </React.Fragment>
        ))}
      </tbody>
    </table>
  );
};

export default Calendar;
