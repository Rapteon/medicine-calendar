import { useState } from "react";
import "./App.css";
import Calendar from "./components/calendar/Calendar";
import Header from "./components/header/Header";
import Picker from "./components/picker/Picker";
import Medicines from "./components/medicines/Medicines";

function App() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [beforeFoodMeds, setBeforeFoodMeds] = useState([]);
  const [afterFoodMeds, setAfterFoodMeds] = useState([]);

  const handleDateChange = ({ year, month }) => {
    setYear(year);
    setMonth(month);
  };

  const handlePrint = () => {
    window.print();
  };
  return (
    <>
      <Header className="row" onPrintAction={handlePrint}></Header>
      <main className="row">
        <div id="medicine-displays" className="row">
          <Medicines
            title="Before Food"
            onChange={(newMeds) => setBeforeFoodMeds(newMeds)}
          ></Medicines>
          <Medicines
            title="After Food"
            onChange={(newMeds) => setAfterFoodMeds(newMeds)}
          ></Medicines>
        </div>
        <Picker
          className="row"
          year={year}
          month={month}
          onDateChange={handleDateChange}
        ></Picker>
        <Calendar
          className="row"
          year={year}
          month={month}
          beforeFoodMeds={beforeFoodMeds}
          afterFoodMeds={afterFoodMeds}
        ></Calendar>
      </main>
    </>
  );
}

export default App;
