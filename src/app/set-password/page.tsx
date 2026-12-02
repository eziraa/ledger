import { Suspense } from "react";

import { SetPasswordForm } from "./set-password-form";

export default function SetPasswordPage() {
  return (
    <div className="bg-muted/30 flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-semibold">Employee Ledger</h1>
          <p className="text-muted-foreground text-sm">Set your password</p>
        </div>
        <Suspense>
          <SetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
