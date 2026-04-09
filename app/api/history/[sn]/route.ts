// app/api/history/[serial]/route.ts
import { NextRequest, NextResponse } from "next/server"
import db from "@/lib/db"

export async function GET(request: NextRequest) {
  // Ambil serial dari URL path (misal: /api/history/SN-123 -> SN-123)
  const url = request.nextUrl.pathname
  const serial = url.split('/').pop()

  if (!serial) {
    return NextResponse.json({ message: "Serial number required" }, { status: 400 })
  }

  try {
    const [rows] = await db.execute(
      `SELECT id, serial_number, event_type, description, created_by, created_at, form_id, form_type
       FROM historical
       WHERE serial_number = ?
       ORDER BY created_at DESC`,
      [serial]
    )
    return NextResponse.json(rows)
  } catch (error) {
    console.error("Error fetching historical data:", error)
    return NextResponse.json({ message: "Server error" }, { status: 500 })
  }
}