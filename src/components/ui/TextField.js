// Labelled input with an inline error message, styled per the design system.
export default function TextField({
  label,
  name,
  error,
  hint,
  className = "",
  ...props
}) {
  const id = `field-${name}`;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={`flex flex-col gap-gutter-xs ${className}`}>
      <label htmlFor={id} className="font-label text-label-lg text-on-surface">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded border bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-outline outline-none transition-colors focus:border-secondary ${
          error ? "border-error" : "border-outline-variant"
        }`}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className="font-body text-body-sm text-error">
          {error}
        </p>
      ) : (
        hint && (
          <p
            id={`${id}-hint`}
            className="font-body text-body-sm text-on-surface-variant"
          >
            {hint}
          </p>
        )
      )}
    </div>
  );
}
