"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState, LoadingState } from "@/components/shared/data-states";
import {
  useCreateIntervention,
  useInterventions,
} from "@/features/evaluations/hooks";
import { ApiRequestError } from "@/lib/api/client";

export function InterventionsPanel({ evaluationId }: { evaluationId: string }) {
  const interventionsQuery = useInterventions(evaluationId);
  const createIntervention = useCreateIntervention(evaluationId);
  const [concernStatus, setConcernStatus] = useState<
    "NOMINAL_COMPLIANCE" | "CONCERN_FLAGGED"
  >("NOMINAL_COMPLIANCE");
  const [details, setDetails] = useState("");

  async function handleAdd() {
    try {
      await createIntervention.mutateAsync({
        concernStatus,
        details: details || null,
      });
      setDetails("");
      toast.success("Intervention recorded.");
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Operational Interventions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {interventionsQuery.isPending && <LoadingState rows={1} />}
        {interventionsQuery.data &&
          interventionsQuery.data.items.length === 0 && (
            <EmptyState title="No critical blockers or active operational concerns flagged" />
          )}
        {interventionsQuery.data?.items.map((item) => (
          <div key={item.id} className="rounded-md border p-3 text-sm">
            <Badge
              variant={
                item.concernStatus === "CONCERN_FLAGGED"
                  ? "destructive"
                  : "default"
              }
            >
              {item.concernStatus === "CONCERN_FLAGGED"
                ? "Concern flagged"
                : "Nominal compliance"}
            </Badge>
            {item.details && (
              <p className="text-muted-foreground mt-2">{item.details}</p>
            )}
          </div>
        ))}

        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="concern-status">Status</FieldLabel>
            <Select
              value={concernStatus}
              onValueChange={(v) => setConcernStatus(v as typeof concernStatus)}
            >
              <SelectTrigger id="concern-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NOMINAL_COMPLIANCE">
                  Nominal compliance
                </SelectItem>
                <SelectItem value="CONCERN_FLAGGED">Concern flagged</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="concern-details">Details</FieldLabel>
            <Textarea
              id="concern-details"
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </Field>
          <Button
            variant="outline"
            size="sm"
            onClick={handleAdd}
            disabled={createIntervention.isPending}
          >
            <Plus className="size-4" /> Add
          </Button>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
