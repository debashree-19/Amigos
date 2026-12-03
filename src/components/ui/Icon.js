// Material Symbols icon, as used throughout the designs. `name` is the ligature, e.g. "search".
export default function Icon({ name, className = "" }) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
