const Header = ({ onPrintAction }) => {
  return (
    <header id="header" className="header__container">
      <h1>Medicine Calendar</h1>
      <button onClick={() => onPrintAction()}>Print</button>
    </header>
  );
};

export default Header;
