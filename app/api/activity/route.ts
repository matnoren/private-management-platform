import { NextResponse } from "next/server";
import { getActivityLogs } from "@/lib/db";

// GET activity logs
export async function GET() {
  try {
    const logs = await getActivityLogs(100);
    return NextResponse.json({ logs });
  } catch (error) {
    console.error("Get activity logs error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
