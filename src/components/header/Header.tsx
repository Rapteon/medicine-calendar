type Theme = "light" | "dark";

type HeaderProps = {
  theme: Theme;
  onToggleTheme: () => void;
};

const Header = ({ theme, onToggleTheme }: HeaderProps) => {
  return (
    <header id="header" className="header__container">
      <h1>Medicine Calendar</h1>
      <button
        type="button"
        className="theme-toggle"
        aria-pressed={theme === "dark"}
        aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        onClick={onToggleTheme}
      >
        {theme === "dark" ? "Light" : "Dark"}
      </button>
    </header>
  );
};

export default Header;
