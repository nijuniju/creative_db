import { NextResponse } from "next/server"
import db from "@/lib/db"

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // mapping camelCase -> snake_case
    const serial_number = body.serialNumber
    const form_type = body.formType
    const subject = body.subject
    const employee = body.employee
    const taken_over_by = body.takenOverBy
    const notes = body.notes ?? null
    const status = body.status ?? "submitted"

    if (!serial_number || !form_type || !subject || !employee || !taken_over_by) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 })
    }

    await db.execute(
      `
      INSERT INTO asset_form
        (serial_number, form_type, subject, employee, taken_over_by, notes, status)
      VALUES
        (?, ?, ?, ?, ?, ?, ?)
      `,
      [serial_number, form_type, subject, employee, taken_over_by, notes, status]
    )

    return NextResponse.json({ message: "OK" }, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ message: "Server error" }, { status: 500 })
  }
}
