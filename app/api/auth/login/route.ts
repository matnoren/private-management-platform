import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations";
import { findUserByEmail, createActivityLog, createSession } from "@/lib/db";
import { verifyPassword, sanitizeUser } from "@/lib/auth";

// In-memory session store for the demo
const sessionStore = new Map<string, number>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const result = loginSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "validation_error", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { email, password } = result.data;

    // Find user
    const user = await findUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { error: "invalid_credentials" },
        { status: 401 }
      );
    }

    // Check if user is active
    if (!user.active) {
      return NextResponse.json({ error: "account_disabled" }, { status: 401 });
    }

    // Verify password
    const validPassword = await verifyPassword(password, user.password);
    if (!validPassword) {
      return NextResponse.json(
        { error: "invalid_credentials" },
        { status: 401 }
      );
    }

    // Get client IP
    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      request.headers.get("x-real-ip") ||
      "unknown";

    // Create session
    const session = await createSession(user.id);
    sessionStore.set(session.id, user.id);

    // Log activity
    await createActivityLog({
      user_id: user.id,
      action: "login",
      entity_type: "session",
      entity_id: null,
      details: "User logged in",
      ip_address: ipAddress,
    });

    return NextResponse.json({
      success: true,
      user: sanitizeUser(user),
      sessionId: session.id,
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
