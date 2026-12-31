import "server-only";
import { unstable_rethrow } from "next/navigation";
import { connection, NextResponse } from "next/server";
import { AuthError } from "./principal";

export function apiError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

/** Runs a route handler and turns authorization failures into 401/403. */
export async function withApiErrors(
  handler: () => Promise<Response>,
): Promise<Response> {
  // Outside the try: never prerender these routes.
  await connection();
  try {
    const response = await handler();
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof AuthError) {
      return apiError(error.message, error.status);
    }
    console.error("[dashboard-api]", error);
    return apiError("Something went wrong. Please try again.", 500);
  }
}
