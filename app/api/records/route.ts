import { NextRequest, NextResponse } from "next/server";
import { getAllRecords, createRecord, createActivityLog } from "@/lib/db";
import { createRecordSchema } from "@/lib/validations";

// GET all records
export async function GET() {
  try {
    const records = await getAllRecords();
    return NextResponse.json({ records });
  } catch (error) {
    console.error("Get records error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

// POST create record
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = createRecordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "validation_error", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const newRecord = await createRecord({
      ...result.data,
      created_by: body.created_by || 1,
    });

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    await createActivityLog({
      user_id: body.created_by || 1,
      action: "create",
      entity_type: "record",
      entity_id: newRecord.id,
      details: `Created record: ${newRecord.title}`,
      ip_address: ipAddress,
    });

    return NextResponse.json({ record: newRecord }, { status: 201 });
  } catch (error) {
    console.error("Create record error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
