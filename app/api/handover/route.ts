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

    const {
      employee,
      takenOverBy,
      itemName,
      serialNumber,
      notes,
      itName,
      company,
      subject,
      handoverDate,
      handoverTime,
      status,
      createdBy,
      itSignature,
      employeeSignature,
    } = body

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

    await conn.beginTransaction()

    // 1. Insert/Update assets
    await conn.execute(
      `
      INSERT INTO assets (
        serial_number,
        name,
        device_name,
        model,
        comp,
        department,
        section,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name        = COALESCE(NULLIF(VALUES(name), ''), name),
        device_name = COALESCE(NULLIF(VALUES(device_name), ''), device_name),
        model       = COALESCE(NULLIF(VALUES(model), ''), model),
        comp        = COALESCE(NULLIF(VALUES(comp), ''), comp),
        department  = COALESCE(NULLIF(VALUES(department), ''), department),
        section     = COALESCE(NULLIF(VALUES(section), ''), section),
        status      = COALESCE(NULLIF(VALUES(status), ''), status)
      `,
      [
        serialNumber,
        employee ?? null,
        deviceName ?? null,
        model ?? null,
        company ?? null,
        body.department ?? null,
        body.section ?? null,
        finalStatus,
      ]
    )

    // 2. Insert ke asset_form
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
        "handover",
        subject ?? "Device Handover",
        employee ?? null,
        takenOverBy ?? null,
        notes ?? null,
        finalStatus,
        company,
        itemName ?? null,
        itName ?? null,
        handoverDate ?? null,
        handoverTime ?? null,
        createdBy ?? null,
        itSignature,
        employeeSignature,
        body.processor ?? null,
        body.ram ?? null,
        body.storage ?? null,
        body.display ?? null,
      ]
    )

    const newFormId = (formResult as any).insertId

    // ✅ Insert ke historical (handover)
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
        "HANDOVER",
        `Device handover to ${employee}`,   // ← employee dari form
        takenOverBy ?? "system",             // IT Officer (bisa kode)
        newFormId,
        "handover",
      ]
    )

    await conn.commit()
    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (err: any) {
    await conn.rollback()
    console.error("POST /api/handover error:", err)
    return NextResponse.json(
      {
        message: err?.sqlMessage ?? err?.message ?? "Server error",
        code: err?.code,
      },
      { status: 500 }
    )
  } finally {
    conn.release()
  }
}