"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Check, KeyRound, Link2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadingState } from "@/components/shared/data-states";
import {
  useEmployeeAccount,
  useProvisionAccount,
} from "@/features/organization/account-hooks";
import { ApiRequestError } from "@/lib/api/client";
import type { UserRole } from "@/generated/prisma/client";

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "EMPLOYEE", label: "Employee" },
  { value: "TEAM_LEAD", label: "Team Lead" },
  { value: "HR_REVIEWER", label: "HR Reviewer" },
  { value: "HR_ADMIN", label: "HR Admin" },
  { value: "SYSTEM_ADMIN", label: "System Admin" },
];

function RoleCheckboxes({
  roles,
  onChange,
}: {
  roles: UserRole[];
  onChange: (roles: UserRole[]) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {ROLE_OPTIONS.map((opt) => (
        <label key={opt.value} className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={roles.includes(opt.value)}
            onCheckedChange={(checked) =>
              onChange(
                checked
                  ? [...roles, opt.value]
                  : roles.filter((r) => r !== opt.value),
              )
            }
          />
          {opt.label}
        </label>
      ))}
    </div>
  );
}

function CopyableLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="bg-muted/30 space-y-2 rounded-md border p-3">
      <p className="text-sm font-medium">Share this link with the employee</p>
      <div className="flex gap-2">
        <Input readOnly value={link} className="font-mono text-xs" />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={async () => {
            await navigator.clipboard.writeText(link);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">
        Works once and expires in 7 days. This won&apos;t be shown again — copy
        it now.
      </p>
    </div>
  );
}

export function AccountPanel({ employeeId }: { employeeId: string }) {
  const accountQuery = useEmployeeAccount(employeeId);
  const provision = useProvisionAccount(employeeId);

  const [open, setOpen] = useState(false);
  const [roles, setRoles] = useState<UserRole[]>(["EMPLOYEE"]);
  const [password, setPassword] = useState("");
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);

  function resetDialogState() {
    setPassword("");
    setGeneratedLink(null);
  }

  async function handleSetPassword() {
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    try {
      const result = await provision.mutateAsync({
        mode: "password",
        roles,
        password,
      });
      toast.success(
        `Password set for ${result.email}. They must change it on first login.`,
      );
      setOpen(false);
      resetDialogState();
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  async function handleGenerateLink() {
    try {
      const result = await provision.mutateAsync({ mode: "link", roles });
      if (result.mode === "link") setGeneratedLink(result.link);
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  const account = accountQuery.data?.account;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Login account</CardTitle>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) resetDialogState();
          }}
        >
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <KeyRound />
              {account ? "Reset password / roles" : "Create login account"}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {account ? "Reset password or roles" : "Create login account"}
              </DialogTitle>
            </DialogHeader>

            {generatedLink ? (
              <CopyableLink link={generatedLink} />
            ) : (
              <div className="space-y-4">
                <Field>
                  <FieldLabel>Roles</FieldLabel>
                  <RoleCheckboxes roles={roles} onChange={setRoles} />
                  <FieldDescription>
                    An employee can hold more than one role (e.g. Team Lead +
                    Employee).
                  </FieldDescription>
                </Field>

                <Tabs defaultValue="link">
                  <TabsList className="w-full">
                    <TabsTrigger value="link" className="flex-1">
                      Generate link
                    </TabsTrigger>
                    <TabsTrigger value="password" className="flex-1">
                      Set password now
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="link" className="space-y-3 pt-2">
                    <p className="text-muted-foreground text-sm">
                      Creates a one-time link the employee can use to set their
                      own password and sign in. Nothing changes for them until
                      they use it.
                    </p>
                    <Button
                      type="button"
                      onClick={handleGenerateLink}
                      disabled={provision.isPending || roles.length === 0}
                      className="w-full"
                    >
                      <Link2 />
                      {provision.isPending ? "Generating…" : "Generate link"}
                    </Button>
                  </TabsContent>
                  <TabsContent value="password" className="space-y-3 pt-2">
                    <Field>
                      <FieldLabel htmlFor="account-password">
                        Temporary password
                      </FieldLabel>
                      <Input
                        id="account-password"
                        type="text"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 8 characters"
                      />
                      <FieldDescription>
                        They&apos;ll be required to change this the first time
                        they sign in.
                      </FieldDescription>
                    </Field>
                    <Button
                      type="button"
                      onClick={handleSetPassword}
                      disabled={provision.isPending || roles.length === 0}
                      className="w-full"
                    >
                      <KeyRound />
                      {provision.isPending ? "Saving…" : "Set password"}
                    </Button>
                  </TabsContent>
                </Tabs>
              </div>
            )}

            {generatedLink && (
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    resetDialogState();
                  }}
                >
                  <Check /> Done
                </Button>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        {accountQuery.isPending && <LoadingState rows={1} />}
        {accountQuery.data && !account && (
          <p className="text-muted-foreground">No login account yet.</p>
        )}
        {account && (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email</span>
              <span>{account.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Roles</span>
              <div className="flex gap-1">
                {account.roles.map((r) => (
                  <Badge key={r} variant="outline" className="text-xs">
                    {r}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <Badge
                variant={
                  account.status === "ACTIVE" ? "default" : "destructive"
                }
              >
                {account.status}
              </Badge>
            </div>
            {account.mustChangePassword && (
              <p className="text-muted-foreground text-xs">
                Must change password on next login.
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
