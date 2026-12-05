// Material Symbols icon, as used throughout the designs. `name` is the ligature, e.g. "search".
// Google's icon stylesheet fixes icons at 24px over Tailwind's text-* classes;
// pass `size` (e.g. 40) for an icon that must be another size.
export default function Icon({ name, className = "", size }) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      style={size ? { fontSize: size } : undefined}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
