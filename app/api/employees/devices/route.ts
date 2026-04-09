import { NextResponse } from "next/server"
import db from "@/lib/db"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const serialNumber = searchParams.get("serialNumber")

    if (!serialNumber) {
      return NextResponse.json({ message: "serialNumber wajib" }, { status: 400 })
    }

    const [rows]: any = await db.execute(
      `
      SELECT
        a.id,
        a.serial_number,
        COALESCE(NULLIF(a.department, ''), '-') AS department,
        COALESCE(NULLIF(a.section, ''), '-') AS section,
        COALESCE(NULLIF(a.comp, ''), '-') AS comp,
        COALESCE(NULLIF(a.status, ''), '-') AS status,
        COALESCE(NULLIF(a.name, ''), '-') AS employee,

        COALESCE(
          NULLIF(a.device_name, ''),
          NULLIF(
            UPPER(SUBSTRING_INDEX(TRIM(COALESCE(f.item_name, '')), ' ', 1)),
            ''
          ),
          '-'
        ) AS device_name,

        COALESCE(
          NULLIF(a.model, ''),
          NULLIF(
            TRIM(
              SUBSTRING(
                TRIM(COALESCE(f.item_name, '')),
                LENGTH(SUBSTRING_INDEX(TRIM(COALESCE(f.item_name, '')), ' ', 1)) + 2
              )
            ),
            ''
          ),
          '-'
        ) AS model,

        COALESCE(NULLIF(s.processor, ''), NULLIF(f.processor, ''), 'Tidak ada data') AS processor,
        COALESCE(NULLIF(s.ram, ''), NULLIF(f.ram, ''), 'Tidak ada data') AS ram,
        COALESCE(NULLIF(s.storage, ''), NULLIF(f.storage, ''), 'Tidak ada data') AS storage,
        COALESCE(NULLIF(s.display, ''), NULLIF(f.display, ''), 'Tidak ada data') AS display

      FROM assets a
      LEFT JOIN asset_specifications s ON a.id = s.asset_id
      LEFT JOIN (
        SELECT af1.serial_number, af1.item_name, af1.processor, af1.ram, af1.storage, af1.display
        FROM asset_form af1
        INNER JOIN (
          SELECT serial_number, MAX(id) AS max_id
          FROM asset_form
          GROUP BY serial_number
        ) last
          ON last.serial_number = af1.serial_number
         AND last.max_id = af1.id
      ) f ON f.serial_number = a.serial_number
      WHERE a.serial_number = ?
      ORDER BY a.id DESC
      `,
      [serialNumber]
    )

    return NextResponse.json(rows ?? [])
  } catch (err: any) {
    console.error("❌ GET /api/employees/devices error:", err?.sqlMessage ?? err?.message ?? err)
    return NextResponse.json(
      { message: err?.sqlMessage ?? err?.message ?? "Server error" },
      { status: 500 }
    )
  }
}