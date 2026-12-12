type HeaderProps = {
  onPrintAction: () => void;
  canPrint: boolean;
};

const Header = ({ onPrintAction, canPrint }: HeaderProps) => {
  return (
    <header id="header" className="header__container">
      <h1>Medicine Calendar</h1>
      <button
        type="button"
        onClick={() => onPrintAction()}
        disabled={!canPrint}
        title={canPrint ? undefined : "Add at least one medicine first"}
      >
        Print
      </button>
    </header>
  );
};

export default Header;
