"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { EmptyState, LoadingState } from "@/components/shared/data-states";
import {
  useCoachingActions,
  useCreateCoachingAction,
} from "@/features/evaluations/hooks";
import { ApiRequestError } from "@/lib/api/client";

export function CoachingActionsPanel({
  evaluationId,
}: {
  evaluationId: string;
}) {
  const actionsQuery = useCoachingActions(evaluationId);
  const createAction = useCreateCoachingAction(evaluationId);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  async function handleAdd() {
    if (!title.trim() || !description.trim()) {
      toast.error("Title and description are required.");
      return;
    }
    try {
      await createAction.mutateAsync({ title, description });
      setTitle("");
      setDescription("");
      toast.success("Coaching action recorded.");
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
        <CardTitle className="text-base">
          Coaching Directives & Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {actionsQuery.isPending && <LoadingState rows={1} />}
        {actionsQuery.data && actionsQuery.data.items.length === 0 && (
          <EmptyState title="No coaching actions recorded" />
        )}
        {actionsQuery.data?.items.map((action) => (
          <div key={action.id} className="rounded-md border p-3 text-sm">
            <p className="font-medium">{action.title}</p>
            <p className="text-muted-foreground">{action.description}</p>
          </div>
        ))}

        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="coaching-title">
              New directive title
            </FieldLabel>
            <Input
              id="coaching-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="coaching-description">Description</FieldLabel>
            <Textarea
              id="coaching-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Button
            variant="outline"
            size="sm"
            onClick={handleAdd}
            disabled={createAction.isPending}
          >
            <Plus className="size-4" /> Add
          </Button>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
