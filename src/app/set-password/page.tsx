import { Suspense } from "react";
import { BookOpenCheck } from "lucide-react";

import { SetPasswordForm } from "./set-password-form";

export default function SetPasswordPage() {
  return (
    <div className="bg-muted/30 flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="flex items-center justify-center gap-2 text-xl font-semibold">
            <BookOpenCheck className="size-5 shrink-0" aria-hidden />
            Employee Ledger
          </h1>
          <p className="text-muted-foreground text-sm">Set your password</p>
        </div>
        <Suspense>
          <SetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
