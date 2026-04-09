import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    
    // Contoh data dummy - ganti dengan data dari database Anda
    const depreciationData = [
      {
        depreciation_date: "2024-01-31",
        cumulative_depreciation: 1500,
        depreciation: 500,
        residual: 8500
      },
      {
        depreciation_date: "2024-02-28",
        cumulative_depreciation: 3000,
        depreciation: 1500,
        residual: 7000
      },
      {
        depreciation_date: "2024-03-31",
        cumulative_depreciation: 4500,
        depreciation: 1500,
        residual: 5500
      },
      {
        depreciation_date: "2024-04-30",
        cumulative_depreciation: 6000,
        depreciation: 1500,
        residual: 4000
      }
    ]
    
    return NextResponse.json(depreciationData)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch depreciation data' },
      { status: 500 }
    )
  }
}