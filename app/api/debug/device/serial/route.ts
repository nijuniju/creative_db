// app/api/debug/device/[serial]/route.ts
import { NextResponse } from "next/server"
import db from "@/lib/db"

export async function GET(
  req: Request,
  { params }: { params: { serial: string } }
) {
  try {
    const serial = decodeURIComponent(params.serial)
    
    // Cek data asset
    const [asset]: any = await db.execute(
      `SELECT * FROM assets WHERE serial_number = ?`,
      [serial]
    )
    
    // Cek data spesifikasi
    const [specs]: any = await db.execute(
      `SELECT * FROM asset_specifications WHERE asset_id = ?`,
      [asset[0]?.id]
    )
    
    // Cek riwayat form
    const [forms]: any = await db.execute(
      `SELECT * FROM asset_form WHERE serial_number = ? ORDER BY created_at DESC`,
      [serial]
    )
    
    return NextResponse.json({
      serial_number: serial,
      asset: asset[0] || null,
      specifications: specs[0] || null,
      form_history: forms
    })
  } catch (err: any) {
    return NextResponse.json({ 
      error: err.message 
    }, { status: 500 })
  }
}