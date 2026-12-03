"use client";

import { Fragment, useState } from "react";
import { format } from "date-fns";
import { ChevronDown, ChevronRight, ScrollText } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/shared/page-heading";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/data-states";
import { useAuditEvents } from "@/features/audit/hooks";
import type { AuditEventItem } from "@/features/audit/types";

function EventDetailRow({ event }: { event: AuditEventItem }) {
  const hasDetail =
    event.reason || event.before || event.after || event.metadata;
  if (!hasDetail) return null;
  return (
    <TableRow className="bg-muted/30">
      <TableCell colSpan={5} className="text-xs">
        <div className="space-y-2 py-2">
          {event.reason && (
            <p>
              <span className="font-medium">Reason:</span> {event.reason}
            </p>
          )}
          {event.before != null && (
            <pre className="bg-muted overflow-x-auto rounded p-2">
              before: {JSON.stringify(event.before, null, 2)}
            </pre>
          )}
          {event.after != null && (
            <pre className="bg-muted overflow-x-auto rounded p-2">
              after: {JSON.stringify(event.after, null, 2)}
            </pre>
          )}
          {event.metadata != null && (
            <pre className="bg-muted overflow-x-auto rounded p-2">
              metadata: {JSON.stringify(event.metadata, null, 2)}
            </pre>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

export function AuditLog() {
  const [actorEmail, setActorEmail] = useState("");
  const [entityType, setEntityType] = useState("");
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const pageSize = 25;

  const eventsQuery = useAuditEvents({
    actorEmail,
    entityType,
    action,
    page,
    pageSize,
  });

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function resetPage() {
    setPage(1);
  }

  return (
    <div className="space-y-4">
      <PageHeading
        icon={
          <ScrollText
            className="text-muted-foreground size-6 shrink-0"
            aria-hidden
          />
        }
      >
        Audit Log
      </PageHeading>

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Actor email…"
          value={actorEmail}
          onChange={(e) => {
            setActorEmail(e.target.value);
            resetPage();
          }}
          className="max-w-xs"
        />
        <Input
          placeholder="Entity type (e.g. Evaluation)…"
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            resetPage();
          }}
          className="max-w-xs"
        />
        <Input
          placeholder="Action contains…"
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            resetPage();
          }}
          className="max-w-xs"
        />
      </div>

      {eventsQuery.isPending && <LoadingState />}
      {eventsQuery.isError && (
        <ErrorState
          description={eventsQuery.error.message}
          onRetry={() => eventsQuery.refetch()}
        />
      )}
      {eventsQuery.data && eventsQuery.data.items.length === 0 && (
        <EmptyState title="No audit events match these filters" />
      )}
      {eventsQuery.data && eventsQuery.data.items.length > 0 && (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8" />
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {eventsQuery.data.items.map((event) => (
                  <Fragment key={event.id}>
                    <TableRow
                      className="hover:bg-muted/50 cursor-pointer"
                      onClick={() => toggle(event.id)}
                    >
                      <TableCell>
                        <Button variant="ghost" size="icon" className="size-6">
                          {expanded.has(event.id) ? (
                            <ChevronDown className="size-4" />
                          ) : (
                            <ChevronRight className="size-4" />
                          )}
                        </Button>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {format(
                          new Date(event.timestamp),
                          "d MMM yyyy, HH:mm:ss",
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {event.actor
                          ? `${event.actor.displayName} (${event.actor.email})`
                          : "System"}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {event.action}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {event.entityType}/{event.entityId.slice(0, 8)}…
                      </TableCell>
                    </TableRow>
                    {expanded.has(event.id) && <EventDetailRow event={event} />}
                  </Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
          <PaginationControls
            page={eventsQuery.data.page}
            pageSize={eventsQuery.data.pageSize}
            total={eventsQuery.data.total}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
