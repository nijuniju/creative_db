import { NextResponse } from "next/server"
import db from "@/lib/db"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const q = (searchParams.get("q") ?? "").trim()

    if (q.length < 2) return NextResponse.json([])

    // Gabungkan dari asset_form DAN assets
    const [rows]: any = await db.execute(
      `
      -- Ambil dari asset_form (riwayat)
      SELECT DISTINCT employee as name
      FROM asset_form
      WHERE employee LIKE ?
      
      UNION
      
      -- Ambil dari assets (saat ini)
      SELECT DISTINCT name
      FROM assets
      WHERE name LIKE ?
      
      ORDER BY name ASC
      LIMIT 10
      `,
      [`%${q}%`, `%${q}%`]
    )

    return NextResponse.json(rows.map((r: any) => r.name))
  } catch (err: any) {
    console.error("GET /api/employees/search error:", err?.message ?? err)
    return NextResponse.json({ message: "Server error" }, { status: 500 })
  }
}