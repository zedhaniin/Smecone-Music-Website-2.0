import { NextResponse } from "next/server";
import { AuthError } from "./auth";

export function handleApiError(error: unknown, fallbackMessage: string) {
  if (error instanceof AuthError) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status }
    );
  }
  console.error(fallbackMessage, error);
  return NextResponse.json(
    { success: false, message: fallbackMessage },
    { status: 500 }
  );
}
