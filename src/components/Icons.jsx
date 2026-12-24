export function Arrow({ direction = "right", size = 20 }) {
  const paths = {
    right: "M3 8h10M9 4l4 4-4 4",
    down: "M8 3v10m-4-4 4 4 4-4",
    diagonal: "M4 12 12 4M5 4h7v7",
  };

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d={paths[direction]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DisplayIcon({ size = 18, dark }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {dark ? (
        <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42 1.42M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
      ) : (
        <path d="M20 15.15A8.4 8.4 0 0 1 8.85 4 8.5 8.5 0 1 0 20 15.15Z" />
      )}
    </svg>
  );
}
