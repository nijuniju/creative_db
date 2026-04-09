import { NextRequest, NextResponse } from 'next/server'
import mysql from 'mysql2/promise'

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: parseInt(process.env.DB_PORT || '3306'),
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> } // ✅ PARAMS ADALAH PROMISE
) {
  try {
    // ✅ AWAIT PARAMS DULU
    const { id } = await params;
    console.log("🔍 API Called for ID/serial_number:", id)
    
    const connection = await mysql.createConnection(dbConfig)
    
    // ✅ COBA CARI DENGAN ID DULU (jika id adalah angka)
    let assetQuery = `SELECT * FROM assets WHERE id = ?`
    let queryParam = id
    
    // Jika id bukan angka, cari dengan serial_number
    if (isNaN(Number(id))) {
      assetQuery = `SELECT * FROM assets WHERE serial_number = ?`
      console.log("🔍 Searching by serial_number:", id)
    } else {
      console.log("🔍 Searching by ID:", id)
    }
    
    const [assetRows]: any = await connection.execute(assetQuery, [queryParam])
    
    console.log("🔍 Found", assetRows.length, "assets")
    
    if (assetRows.length === 0) {
      await connection.end()
      console.log("❌ Asset not found for:", id)
      return NextResponse.json(
        { error: 'Asset not found', requested: id },
        { status: 404 }
      )
    }
    
    const asset = assetRows[0]
    console.log("✅ Found asset:", asset)
    
    // Gunakan serial_number dari asset untuk query ke tabel lain
    const serialNumber = asset.serial_number
    console.log("🔍 Using serial_number for related tables:", serialNumber)
    
    // Fetch specification
    const [specRows]: any = await connection.execute(
      `SELECT * FROM specifications WHERE serial_number = ?`,
      [serialNumber]
    )
    console.log("📊 Specification found:", specRows.length)
    
    // Fetch accounting
    const [accountRows]: any = await connection.execute(
      `SELECT * FROM accounting WHERE serial_number = ?`,
      [serialNumber]
    )
    console.log("💰 Accounting found:", accountRows.length)
    
    // Fetch general information
    const [generalRows]: any = await connection.execute(
      `SELECT * FROM general_informations WHERE serial_number = ?`,
      [serialNumber]
    )
    console.log("📋 General info found:", generalRows.length)
    
    await connection.end()
    
    // Format response dengan fallback
    const responseData = {
      id: asset.id?.toString() || '',
      name: asset.name || '',
      status: asset.status || '',
      serial_number: asset.serial_number || '',
      department: asset.department || '',
      section: asset.section || '',
      model: asset.model || '',
      device_name: asset.device_name || '',
      comp: asset.comp || '',
      specification: specRows[0] || {
        processor: '',
        generation: '',
        vga: '',
        ram: '',
        storage: '',
        display: '',
        accessories: '',
        additional_ram: ''
      },
      accounting: accountRows[0] || {
        cost: '',
        year_purchased: '',
        device_lifetime: '',
        company: ''
      },
      general_information: generalRows[0] || {
        current_user: '',
        deployment_date: '',
        location: '',
        sub_location: '',
        condition: '',
        user_hold: '',
        anydesk_id: '',
        operating_system: '',
        windows_key: '',
        windows_version: ''
      }
    }
    
    console.log("🎯 Response ready for:", responseData.id, responseData.name)
    return NextResponse.json(responseData)
    
  } catch (error) {
    console.error('❌ Database error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch asset details' },
      { status: 500 }
    )
  }
}