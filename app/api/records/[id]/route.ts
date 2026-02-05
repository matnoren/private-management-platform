import { NextRequest, NextResponse } from "next/server";
import {
  getRecordById,
  updateRecord,
  deleteRecord,
  createActivityLog,
} from "@/lib/db";
import { updateRecordSchema } from "@/lib/validations";

// GET single record
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordId = parseInt(id, 10);

    if (isNaN(recordId)) {
      return NextResponse.json({ error: "invalid_id" }, { status: 400 });
    }

    const record = await getRecordById(recordId);

    if (!record) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    return NextResponse.json({ record });
  } catch (error) {
    console.error("Get record error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

// PATCH update record
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordId = parseInt(id, 10);

    if (isNaN(recordId)) {
      return NextResponse.json({ error: "invalid_id" }, { status: 400 });
    }

    const body = await request.json();
    const result = updateRecordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "validation_error", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const record = await getRecordById(recordId);
    if (!record) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const updatedRecord = await updateRecord(recordId, result.data);

    if (!updatedRecord) {
      return NextResponse.json({ error: "update_failed" }, { status: 500 });
    }

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    await createActivityLog({
      user_id: 1,
      action: "update",
      entity_type: "record",
      entity_id: recordId,
      details: `Updated record: ${updatedRecord.title}`,
      ip_address: ipAddress,
    });

    return NextResponse.json({ record: updatedRecord });
  } catch (error) {
    console.error("Update record error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

// DELETE record
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordId = parseInt(id, 10);

    if (isNaN(recordId)) {
      return NextResponse.json({ error: "invalid_id" }, { status: 400 });
    }

    const record = await getRecordById(recordId);
    if (!record) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const deleted = await deleteRecord(recordId);

    if (!deleted) {
      return NextResponse.json({ error: "delete_failed" }, { status: 500 });
    }

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    await createActivityLog({
      user_id: 1,
      action: "delete",
      entity_type: "record",
      entity_id: recordId,
      details: `Deleted record: ${record.title}`,
      ip_address: ipAddress,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete record error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
