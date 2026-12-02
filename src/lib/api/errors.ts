import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    requestId: string;
    fieldErrors?: Record<string, string[]>;
  };
};

function errorResponse(
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string[]>,
) {
  const body: ApiErrorBody = {
    error: { code, message, requestId: randomUUID(), fieldErrors },
  };
  return NextResponse.json(body, { status });
}

export const apiErrors = {
  unauthorized: (message = "Authentication required.") =>
    errorResponse(401, "UNAUTHORIZED", message),
  forbidden: (message = "You do not have permission to perform this action.") =>
    errorResponse(403, "FORBIDDEN", message),
  notFound: (message = "Resource not found.") =>
    errorResponse(404, "NOT_FOUND", message),
  conflict: (message: string) => errorResponse(409, "CONFLICT", message),
  validation: (
    fieldErrors: Record<string, string[]>,
    message = "Validation failed.",
  ) => errorResponse(422, "VALIDATION_ERROR", message, fieldErrors),
  internal: (message = "Something went wrong.") =>
    errorResponse(500, "INTERNAL_ERROR", message),
};
