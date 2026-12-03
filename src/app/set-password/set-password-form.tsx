"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingState } from "@/components/shared/data-states";

type TokenCheck = { valid: boolean; displayName?: string };

export function SetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [check, setCheck] = useState<TokenCheck | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch(`/api/set-password?token=${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then(setCheck)
      .catch(() => setCheck({ valid: false }));
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(
          body?.error?.fieldErrors?.token?.[0] ??
            "Something went wrong. Please try again.",
        );
        return;
      }
      setDone(true);
      setTimeout(() => router.push("/login"), 2000);
    } finally {
      setSubmitting(false);
    }
  }

  const effectiveCheck: TokenCheck | null = token ? check : { valid: false };

  if (!effectiveCheck) return <LoadingState rows={3} />;

  if (!effectiveCheck.valid) {
    return (
      <Card>
        <CardContent className="space-y-3 pt-6 text-center text-sm">
          <p className="font-medium">This link is invalid or has expired.</p>
          <p className="text-muted-foreground">
            Ask HR or your Team Lead to send you a new one, or{" "}
            <Link href="/login" className="underline">
              go to sign in
            </Link>
            .
          </p>
        </CardContent>
      </Card>
    );
  }

  if (done) {
    return (
      <Card>
        <CardContent className="space-y-3 pt-6 text-center text-sm">
          <p className="font-medium">Your password has been set.</p>
          <p className="text-muted-foreground">Redirecting you to sign in…</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        {effectiveCheck.displayName && (
          <p className="text-muted-foreground mb-4 text-center text-sm">
            Welcome, {effectiveCheck.displayName}. Choose a password to finish
            setting up your account.
          </p>
        )}
        <form onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="new-password">New password</FieldLabel>
              <PasswordInput
                id="new-password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="confirm-password">
                Confirm password
              </FieldLabel>
              <PasswordInput
                id="confirm-password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </Field>
            {error && <FieldError>{error}</FieldError>}
            <Button type="submit" disabled={submitting} className="w-full">
              <KeyRound /> {submitting ? "Saving…" : "Set password"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
