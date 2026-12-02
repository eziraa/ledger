import type { ApiErrorBody } from "@/lib/api/errors";

export class ApiRequestError extends Error {
  status: number;
  code: string;
  fieldErrors?: Record<string, string[]>;

  constructor(status: number, body: ApiErrorBody["error"]) {
    super(body.message);
    this.status = status;
    this.code = body.code;
    this.fieldErrors = body.fieldErrors;
  }
}

export async function apiFetch<T>(
  input: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  if (!response.ok) {
    const body = (await response
      .json()
      .catch(() => null)) as ApiErrorBody | null;
    if (body?.error) {
      throw new ApiRequestError(response.status, body.error);
    }
    throw new ApiRequestError(response.status, {
      code: "UNKNOWN_ERROR",
      message: `Request failed with status ${response.status}`,
      requestId: "",
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}
