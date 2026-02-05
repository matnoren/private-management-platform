import { NextRequest, NextResponse } from "next/server";
import { hashPassword, sanitizeUser } from "@/lib/auth";
import {
  findUserById,
  updateUser,
  deleteUser,
  deleteUserSessions,
  findUserByEmail,
  createActivityLog,
} from "@/lib/db";
import { updateUserSchema } from "@/lib/validations";

// GET single user
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      return NextResponse.json({ error: "invalid_id" }, { status: 400 });
    }

    const user = await findUserById(userId);

    if (!user) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    return NextResponse.json({ user: sanitizeUser(user) });
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

// PATCH update user
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      return NextResponse.json({ error: "invalid_id" }, { status: 400 });
    }

    const body = await request.json();
    const result = updateUserSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "validation_error", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const user = await findUserById(userId);
    if (!user) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const updates = { ...result.data };

    // Check if email is being changed and if it's already taken
    if (updates.email && updates.email !== user.email) {
      const existingUser = await findUserByEmail(updates.email);
      if (existingUser) {
        return NextResponse.json({ error: "email_exists" }, { status: 409 });
      }
    }

    // Hash password if being updated
    if (updates.password) {
      updates.password = await hashPassword(updates.password);
    }

    const updatedUser = await updateUser(userId, updates);

    if (!updatedUser) {
      return NextResponse.json({ error: "update_failed" }, { status: 500 });
    }

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    await createActivityLog({
      user_id: 1,
      action: "update",
      entity_type: "user",
      entity_id: userId,
      details: `Updated user: ${updatedUser.email}`,
      ip_address: ipAddress,
    });

    return NextResponse.json({ user: sanitizeUser(updatedUser) });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

// DELETE user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      return NextResponse.json({ error: "invalid_id" }, { status: 400 });
    }

    const user = await findUserById(userId);
    if (!user) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    // Delete user sessions first
    await deleteUserSessions(userId);

    const deleted = await deleteUser(userId);

    if (!deleted) {
      return NextResponse.json({ error: "delete_failed" }, { status: 500 });
    }

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    await createActivityLog({
      user_id: 1,
      action: "delete",
      entity_type: "user",
      entity_id: userId,
      details: `Deleted user: ${user.email}`,
      ip_address: ipAddress,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
