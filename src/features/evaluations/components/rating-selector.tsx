"use client";

import { cn } from "@/lib/utils";

const RATING_LABELS: Record<number, string> = {
  1: "Significant improvement required",
  2: "Below expectations",
  3: "Meets expectations",
  4: "Strong performance",
  5: "Exceptional performance",
};

export function RatingSelector({
  value,
  onChange,
  disabled,
  name,
}: {
  value: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
  name: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={`${name} rating`}
      className="flex flex-col gap-1"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          disabled={disabled}
          onClick={() => onChange(n)}
          className={cn(
            "flex items-center gap-2 rounded-md border px-2 py-1.5 text-left text-sm transition-colors",
            value === n
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input hover:bg-muted",
            disabled && "cursor-not-allowed opacity-50",
          )}
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded border border-current text-xs font-medium">
            {n}
          </span>
          <span>{RATING_LABELS[n]}</span>
        </button>
      ))}
    </div>
  );
}
