import { NextResponse } from "next/server"
import db from "@/lib/db"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const comp = searchParams.get("comp")

    let sql = "SELECT * FROM assets"
    const params: any[] = []

    if (comp && comp !== "ALL") {
      sql += " WHERE comp = ?"
      params.push(comp)
    }

    sql += " ORDER BY created_at DESC"

    const [rows] = await db.query(sql, params)

    return NextResponse.json(rows)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { message: "Failed to fetch assets" },
      { status: 500 }
    )
  }
}