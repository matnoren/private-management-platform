import { NextRequest, NextResponse } from "next/server";
import { createActivityLog, deleteSession } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const sessionId = body.sessionId;
    const userId = body.userId;

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      request.headers.get("x-real-ip") ||
      "unknown";

    if (sessionId) {
      await deleteSession(sessionId);
    }

    if (userId) {
      await createActivityLog({
        user_id: userId,
        action: "logout",
        entity_type: "session",
        entity_id: null,
        details: "User logged out",
        ip_address: ipAddress,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
