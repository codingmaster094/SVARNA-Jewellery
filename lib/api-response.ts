import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "@/lib/auth";

export interface ApiSuccess<T = unknown> {
  success: true;
  data: T;
  message?: string;
  meta?: Record<string, unknown>;
}

export interface ApiError {
  success: false;
  error: string;
  details?: unknown;
}

export function ok<T>(
  data: T,
  message?: string,
  meta?: Record<string, unknown>,
  status = 200
) {
  const body: ApiSuccess<T> = { success: true, data };
  if (message) body.message = message;
  if (meta) body.meta = meta;
  return NextResponse.json(body, { status });
}

export function created<T>(data: T, message = "Created successfully") {
  return ok(data, message, undefined, 201);
}

export function badRequest(error: string, details?: unknown) {
  return NextResponse.json({ success: false, error, details }, { status: 400 });
}

export function unauthorized(error = "Authentication required") {
  return NextResponse.json({ success: false, error }, { status: 401 });
}

export function forbidden(error = "Insufficient permissions") {
  return NextResponse.json({ success: false, error }, { status: 403 });
}

export function notFound(error = "Resource not found") {
  return NextResponse.json({ success: false, error }, { status: 404 });
}

export function tooManyRequests(error = "Too many requests. Please try again later.") {
  return NextResponse.json({ success: false, error }, { status: 429 });
}

export function handleApiError(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: err.status }
    );
  }

  if (err instanceof ZodError) {
    return badRequest("Validation failed", err.flatten().fieldErrors);
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: number }).code === 11000
  ) {
    return badRequest("A record with this unique value already exists.");
  }

  const message =
    err instanceof Error ? err.message : "An unexpected error occurred";

  if (message.includes("MONGODB_URI is not configured")) {
    return NextResponse.json(
      { success: false, error: message },
      { status: 503 }
    );
  }

  console.error("[API Error]:", err);
  return NextResponse.json(
    { success: false, error: "Internal server error" },
    { status: 500 }
  );
}

export function parsePagination(searchParams: URLSearchParams, defaultLimit = 12) {
  const page = Math.max(1, Number(searchParams.get("page") || 1) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number(searchParams.get("limit") || defaultLimit) || defaultLimit)
  );
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}
