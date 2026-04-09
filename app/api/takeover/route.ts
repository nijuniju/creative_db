import { NextResponse } from "next/server"
import db from "@/lib/db"

function deriveAssetMeta(itemName: string) {
  const clean = (itemName || "").trim().replace(/\s+/g, " ")
  if (!clean) return { deviceName: null as string | null, model: null as string | null }

  const parts = clean.split(" ")
  const deviceName = parts[0] || null
  const model = parts.slice(1).join(" ").trim() || null
  return { deviceName, model }
}

function getITOfficerName(code: string | undefined | null): string {
  const map: Record<string, string> = {
    it1: "Junita Ruth Veron - IT Officer",
    it2: "Tholhah Rafi - IT Officer",
    it3: "Mukhlis Nur Majid - IT Officer",
  }
  if (!code) return "IT Officer"
  return map[code] || code
}

export async function POST(req: Request) {
  const conn = await db.getConnection()

  try {
    const body = await req.json()
    console.log("📦 Request body:", body)

    const {
      employee,
      name,
      takenOverBy,
      itemName,
      serialNumber,
      notes,
      itName,
      company,
      subject,
      takeoverDate,
      takeoverTime,
      status,
      createdBy,
      itSignature,
      employeeSignature,
      processor,
      ram,
      storage,
      display,
    } = body

    // employee yang melepaskan device (untuk history)
    const employeeFrom = employee ?? name ?? null

    // ✅ Untuk database assets, current user diisi "IT Support"
    const newCurrentUser = "IT Support"

    if (!serialNumber || !company) {
      return NextResponse.json(
        { message: "serialNumber dan company wajib diisi" },
        { status: 400 }
      )
    }

    if (!itSignature || !employeeSignature) {
      return NextResponse.json(
        { message: "Signature IT dan Employee wajib diisi" },
        { status: 400 }
      )
    }

    const finalStatus =
      status && status.toString().trim() !== "" ? status.toString().trim() : "ACTIVE"

    const { deviceName, model } = deriveAssetMeta(itemName)
    const officerName = getITOfficerName(takenOverBy)

    await conn.beginTransaction()

    // ✅ Update assets: name diisi "IT Support", status dari dropdown
    await conn.execute(
      `
      INSERT INTO assets (
        serial_number, name, device_name, model, comp, status
      )
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name        = VALUES(name),
        device_name = COALESCE(NULLIF(VALUES(device_name), ''), device_name),
        model       = COALESCE(NULLIF(VALUES(model), ''), model),
        comp        = COALESCE(NULLIF(VALUES(comp), ''), comp),
        status      = VALUES(status)
      `,
      [
        serialNumber,
        newCurrentUser,   // ← "IT Support"
        deviceName ?? null,
        model ?? null,
        company ?? null,
        finalStatus,
      ]
    )

    // Insert ke asset_form (simpan employeeFrom untuk riwayat)
    const [formResult]: any = await conn.execute(
      `
      INSERT INTO asset_form (
        serial_number,
        form_type,
        subject,
        employee,
        taken_over_by,
        notes,
        status,
        company,
        item_name,
        it_name,
        takeover_date,
        takeover_time,
        created_by,
        it_signature,
        employee_signature,
        processor,
        ram,
        storage,
        display
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        serialNumber,
        "takeover",
        subject ?? "Device Takeover",
        employeeFrom,
        takenOverBy ?? null,
        notes ?? null,
        finalStatus,
        company,
        itemName ?? null,
        itName ?? null,
        takeoverDate ?? null,
        takeoverTime ?? null,
        createdBy ?? null,
        itSignature,
        employeeSignature,
        processor ?? null,
        ram ?? null,
        storage ?? null,
        display ?? null,
      ]
    )

    const newFormId = (formResult as any).insertId

    // Insert ke historical dengan deskripsi menggunakan employeeFrom
    await conn.execute(
      `
      INSERT INTO historical (
        serial_number,
        event_type,
        description,
        created_by,
        form_id,
        form_type
      ) VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        serialNumber,
        "TAKEOVER",
        `Device takeover from ${employeeFrom || "unknown user"}`,
        officerName,
        newFormId,
        "takeover",
      ]
    )

    // Update spesifikasi di assets (opsional)
    try {
      await conn.execute(
        `
        UPDATE assets
        SET
          processor = COALESCE(NULLIF(?, ''), processor),
          ram = COALESCE(NULLIF(?, ''), ram),
          storage = COALESCE(NULLIF(?, ''), storage),
          display = COALESCE(NULLIF(?, ''), display)
        WHERE serial_number = ?
        `,
        [processor ?? null, ram ?? null, storage ?? null, display ?? null, serialNumber]
      )
    } catch (specError) {
      console.warn("⚠️ Gagal update spesifikasi di assets:", specError)
    }

    await conn.commit()
    return NextResponse.json(
      { ok: true, newCurrentUser, status: finalStatus, employeeFrom },
      { status: 201 }
    )
  } catch (err: any) {
    await conn.rollback()
    console.error("❌ POST /api/takeover error:", err)
    return NextResponse.json(
      { message: err?.sqlMessage ?? err?.message ?? "Server error" },
      { status: 500 }
    )
  } finally {
    conn.release()
  }
}