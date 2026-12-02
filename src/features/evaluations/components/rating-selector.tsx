"use client";

import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
    <div role="radiogroup" aria-label={`${name} rating`} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <Tooltip key={n}>
          <TooltipTrigger asChild>
            <button
              type="button"
              role="radio"
              aria-checked={value === n}
              disabled={disabled}
              onClick={() => onChange(n)}
              className={cn(
                "flex size-8 items-center justify-center rounded-md border text-sm font-medium transition-colors",
                value === n
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input hover:bg-muted",
                disabled && "cursor-not-allowed opacity-50",
              )}
            >
              {n}
            </button>
          </TooltipTrigger>
          <TooltipContent>{RATING_LABELS[n]}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
