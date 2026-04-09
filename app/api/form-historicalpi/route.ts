import { NextResponse } from "next/server"
import db from "@/lib/db"

export async function GET() {
  try {
    const [rows] = await db.execute(`
      SELECT
        a.serial_number,
        MAX(f.created_at) AS last_activity
      FROM assets a
      LEFT JOIN asset_form f
        ON f.serial_number = a.serial_number
      GROUP BY a.serial_number
      ORDER BY last_activity IS NULL, last_activity DESC
    `)

    return NextResponse.json(rows, { status: 200 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ message: "Server error" }, { status: 500 })
  }
}