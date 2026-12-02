"use client";

import { CheckCircle2, Circle } from "lucide-react";

import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RatingSelector } from "@/features/evaluations/components/rating-selector";
import type { KpiCriterion } from "@/features/criteria/types";

export type CriterionFieldValue = { rating: number | null; comment: string };

export function CriterionField({
  criterion,
  value,
  onChange,
  disabled,
}: {
  criterion: KpiCriterion;
  value: CriterionFieldValue;
  onChange: (value: CriterionFieldValue) => void;
  disabled?: boolean;
}) {
  const complete =
    value.rating !== null &&
    (!criterion.commentRequired || value.comment.trim().length > 0);

  return (
    <div className="space-y-2 rounded-md border p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            {complete ? (
              <CheckCircle2 className="size-4 text-green-600" aria-hidden />
            ) : (
              <Circle className="text-muted-foreground size-4" aria-hidden />
            )}
            <span className="font-medium">{criterion.name}</span>
            {criterion.required && (
              <Badge variant="outline" className="text-xs">
                Required
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            {criterion.description}
          </p>
        </div>
        <span className="text-muted-foreground shrink-0 text-xs">
          {value.rating !== null
            ? `${((value.rating / 5) * Number(criterion.maxPoints)).toFixed(1)} / ${criterion.maxPoints} pts`
            : `max ${criterion.maxPoints} pts`}
        </span>
      </div>

      <RatingSelector
        name={criterion.name}
        value={value.rating}
        onChange={(rating) => onChange({ ...value, rating })}
        disabled={disabled}
      />

      <Textarea
        placeholder={
          criterion.commentRequired
            ? "Evidence/comment required…"
            : "Evidence/comment (optional)…"
        }
        value={value.comment}
        onChange={(e) => onChange({ ...value, comment: e.target.value })}
        disabled={disabled}
        rows={2}
      />
    </div>
  );
}
