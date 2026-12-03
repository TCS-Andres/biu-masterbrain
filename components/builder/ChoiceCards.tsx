"use client";

type Option<T extends string> = { value: T; title: string; body: string; meta?: string };

/** Radio buttons drawn as cards. Native inputs, so arrow keys and screen readers work. */
export default function ChoiceCards<T extends string>({
  name,
  legend,
  hint,
  value,
  options,
  onChange,
}: {
  name: string;
  legend: string;
  hint?: string;
  /** Null when nothing is picked yet. */
  value: T | null;
  options: Option<T>[];
  onChange: (v: T) => void;
}) {
  const hintId = hint ? name + "-hint" : undefined;
  return (
    <fieldset aria-describedby={hintId}>
      <legend className="text-sm font-bold text-navy">{legend}</legend>
      {hint && (
        <p id={hintId} className="mt-1 text-[15px] text-ink">
          {hint}
        </p>
      )}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label
              key={o.value}
              className={
                "flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition focus-within:ring-2 focus-within:ring-blue focus-within:ring-offset-2 " +
                (on ? "border-orange bg-orange/[0.07]" : "border-mist bg-white hover:border-muted")
              }
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={on}
                onChange={() => onChange(o.value)}
                className="mt-1 h-5 w-5 shrink-0 accent-navy"
              />
              <span className="min-w-0">
                <span className="block font-display text-lg font-bold leading-tight text-navy">{o.title}</span>
                {o.meta && <span className="mt-1 block text-sm font-medium text-navy">{o.meta}</span>}
                <span className="mt-1 block text-[15px] leading-snug text-ink">{o.body}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
