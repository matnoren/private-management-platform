import { NextRequest, NextResponse } from "next/server";
import { hashPassword, sanitizeUser } from "@/lib/auth";
import {
  getAllUsers,
  createUser,
  findUserByEmail,
  createActivityLog,
} from "@/lib/db";
import { createUserSchema } from "@/lib/validations";

// GET all users
export async function GET() {
  try {
    const users = await getAllUsers();
    return NextResponse.json({ users: users.map(sanitizeUser) });
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

// POST create user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = createUserSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "validation_error", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { email, password, name, role, active } = result.data;

    // Check if email exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: "email_exists" }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);

    const newUser = await createUser({
      email,
      password: hashedPassword,
      name,
      role,
      active,
    });

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    await createActivityLog({
      user_id: 1,
      action: "create",
      entity_type: "user",
      entity_id: newUser.id,
      details: `Created user: ${email}`,
      ip_address: ipAddress,
    });

    return NextResponse.json({ user: sanitizeUser(newUser) }, { status: 201 });
  } catch (error) {
    console.error("Create user error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
