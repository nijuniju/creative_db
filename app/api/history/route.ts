import { NextResponse } from "next/server"
import db from "@/lib/db"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const employee = (searchParams.get("employee") || "").trim()

    if (!employee) {
      return NextResponse.json({ message: "employee wajib" }, { status: 400 })
    }

    // JOIN assets + asset_specifications
    // asumsi: assets.name = nama employee
    // asset_specifications.asset_id = assets.id
    const [rows] = await db.execute(
      `
      SELECT
        a.id,
        a.name AS employee_name,
        a.serial_number,
        a.device_name,
        a.model,
        a.comp,
        s.processor,
        s.ram,
        s.storage,
        s.display
      FROM assets a
      LEFT JOIN asset_specifications s ON s.asset_id = a.id
      WHERE a.name LIKE ?
      ORDER BY a.created_at DESC
      `,
      [`%${employee}%`]
    )

    return NextResponse.json(rows)
  } catch (err: any) {
    console.error("GET /api/employees/history error:", err?.message ?? err)
    return NextResponse.json({ message: "Server error" }, { status: 500 })
  }
}
