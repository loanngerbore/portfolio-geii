export function Control({ label, min = 0, max, value, onChange, display, children }) {
  return (
    <label className="bench-control">
      <span>{label}</span>
      <strong>{display}</strong>
      <input type="range" min={min} max={max} value={value}
        aria-label={label} aria-valuetext={display}
        onChange={event => onChange(event.target.valueAsNumber)}
        style={{ "--fill": ((value - min) / (max - min) * 100) + "%" }} />
      {children}
    </label>
  );
}

export function SourceNote({ document, page, children }) {
  return (
    <footer className="bench-note">
      <p>{children}</p>
      <a href={document.href + "#page=" + page} target="_blank" rel="noreferrer">
        Dossier de conception · p. {page} <span aria-hidden="true">↗</span>
      </a>
    </footer>
  );
}
