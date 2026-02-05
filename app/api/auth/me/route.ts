import { NextResponse } from "next/server";

// This endpoint is no longer needed as we use client-side session management
// Keeping it for backwards compatibility
export async function GET() {
  return NextResponse.json({ user: null }, { status: 401 });
}
