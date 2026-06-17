export default function ThemeToggle({ theme, onThemeChange }) {
  const options = [
    { value: "dark", label: "Sombre" },
    { value: "light", label: "Clair" },
  ];

  return (
    <div
      className="flex rounded-full border border-white/10 bg-white/[0.045] p-1"
      aria-label="Choix du thème"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onThemeChange(option.value)}
          className={`rounded-full px-3 py-2 text-xs font-medium transition sm:px-4 ${
            theme === option.value
              ? "bg-white text-ink shadow-glow"
              : "text-white/[0.58] hover:bg-white/10 hover:text-white"
          }`}
          aria-pressed={theme === option.value}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
