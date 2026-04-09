"use client"

import type React from "react"
import { cn } from "@/lib/utils"
import { useState, useEffect } from "react"
import { 
  ArrowLeft, 
  Cpu, 
  DollarSign, 
  Info, 
  Zap, 
  User, 
  MapPin, 
  Calendar,
  Monitor,
  Key,
  Building,
  HardDrive,
  MemoryStick,
  CpuIcon,
  Layers,
  Package,
  Clock,
  CheckCircle,
  Shield,
  Smartphone,
  Server,
  Loader2,
  AlertCircle,
  X,
  Table,
  ChevronDown,
  History
} from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Fungsi helper untuk handle string yang mungkin undefined/null
function safeUpperCase(str: string | undefined | null): string {
  if (!str) return ''
  return str.toUpperCase()
}

// Fungsi untuk mendapatkan nilai atau string kosong
function safeValue(value: any): string {
  if (value === undefined || value === null) return ''
  return String(value)
}

// Fungsi untuk rupiah
function formatRupiah(value: number | string) {
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(Number(value))

  return `Rp. ${formatted}`
}

interface FileDetailPageProps {
  fileId: string
  onBack: () => void
  isPopup?: boolean
}

interface DepreciationData {
  depreciation_date: string
  cumulative_depreciation: number
  depreciation: number
  residual: number
  linked?: boolean // ← TAMBAHKAN INI untuk data read-only
}

interface AssetDetail {
  id: string
  name: string
  status: string
  serial_number: string
  department: string
  section: string
  model: string
  device_name: string
  comp: string
  specification: {
    processor: string
    generation: string
    vga: string
    ram: string
    storage: string
    display: string
    accessories: string
    additional_ram: string
  }
  accounting: {
    cost: string
    year_purchased: string
    device_lifetime: string
    company: string
  }
  general_information: {
    cur_user: string
    deployment_date: string
    location: string
    sub_location: string
    condition: string
    user_hold: string
    anydesk_id: string
    operating_system: string
    windows_key: string
    windows_version: string
  }
  depreciation?: DepreciationData[]
  historical?: HistoricalData[] // ← TAMBAHKAN INI untuk tab historical
}

// ✅ TAMBAHKAN INTERFACE UNTUK HISTORICAL DATA
interface HistoricalData {
  id: string
  date: string
  action: string
  user: string
  description: string
  previous_value?: string
  new_value?: string
  formId?: number
  formType?: "handover" | "takeover"
}

// ✅ FUNGSI BARU UNTUK WARNA STATUS SAJA
function getStatusColorScheme(status: string) {
  const statusLower = status.toLowerCase()
  
  if (statusLower.includes("active")) {
    return {
      pillBg: "bg-emerald-100 text-emerald-800 border-emerald-300",
      iconColor: "text-emerald-600",
    }
  }
  
  if (statusLower.includes("broken") || statusLower.includes("lost")) {
    return {
      pillBg: "bg-rose-100 text-rose-800 border-rose-300",
      iconColor: "text-rose-600",
    }
  }
  
  if (statusLower.includes("hold") || statusLower.includes("on hold")) {
    return {
      pillBg: "bg-amber-100 text-amber-800 border-amber-300",
      iconColor: "text-amber-600",
    }
  }
  
  if (statusLower.includes("idle") || statusLower.includes("ready")) {
    return {
      pillBg: "bg-sky-100 text-sky-800 border-sky-300",
      iconColor: "text-sky-600",
    }
  }
  
  if (statusLower.includes("for customer")) {
    return {
      pillBg: "bg-green-100 text-green-800 border-green-300",
      iconColor: "text-green-600",
    }
  }
  
  // Default
  return {
    pillBg: "bg-gray-100 text-gray-800 border-gray-300",
    iconBg: "bg-gray-500/20",
    iconColor: "text-gray-600",
  }
}

// Skema warna statis (pastel putih keabu-abuan)
function getStaticColorScheme() {
  return {
    bgGradient: "bg-gradient-to-br from-gray-50 via-gray-50 to-gray-100",
    headerGradient: "from-gray-100 via-gray-150 to-gray-200",
    cardBg: "bg-white/95 backdrop-blur-sm",
    borderColor: "border-gray-200",
    textColor: "text-gray-800",
    headerText: "text-gray-800",
    accent: "gray",
    iconBg: "bg-gray-100",
    iconColor: "text-gray-600",
    glow: "shadow-[0_0_30px_-10px_rgba(0,0,0,0.05)]",
    tabActive: "bg-white text-gray-900 shadow-md",
  }
}

// Icon mapping untuk setiap field
const iconMap: Record<string, React.ReactNode> = {
  "CURRENT USER": <User className="h-4 w-4" />,
  "SUB LOCATION": <MapPin className="h-4 w-4" />,
  "ANYDESK ID": <Monitor className="h-4 w-4" />,
  "WINDOWS VERSION": <Layers className="h-4 w-4" />,
  "DEPLOYMENT DATE": <Calendar className="h-4 w-4" />,
  "CONDITION": <CheckCircle className="h-4 w-4" />,
  "OPERATING SYSTEM": <Server className="h-4 w-4" />,
  "LOCATION": <Building className="h-4 w-4" />,
  "USER HOLD": <Shield className="h-4 w-4" />,
  "WINDOWS KEY": <Key className="h-4 w-4" />,
  "PROCESSOR": <CpuIcon className="h-4 w-4" />,
  "GENERATION": <Clock className="h-4 w-4" />,
  "GRAPHICS (VGA)": <Smartphone className="h-4 w-4" />,
  "RAM": <MemoryStick className="h-4 w-4" />,
  "STORAGE": <HardDrive className="h-4 w-4" />,
  "DISPLAY": <Monitor className="h-4 w-4" />,
  "ACCESSORIES": <Package className="h-4 w-4" />,
  "ADDITIONAL RAM": <MemoryStick className="h-4 w-4" />,
  "COST": <DollarSign className="h-4 w-4" />,
  "YEAR PURCHASED": <Calendar className="h-4 w-4" />,
  "DEVICE LIFETIME": <Clock className="h-4 w-4" />,
  "COMPANY": <Building className="h-4 w-4" />,
}

export function FileDetailPage({ fileId, onBack, isPopup = true }: FileDetailPageProps) {
  const [fileData, setFileData] = useState<AssetDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch data dari API
  useEffect(() => {
    const fetchAssetDetail = async () => {
      setLoading(true)
      setError(null)
      try {
        console.log("Fetching asset for ID:", fileId)
        const response = await fetch(`/api/assets/${fileId}`)
        
        console.log("Response status:", response.status)
        console.log("Response headers:", response.headers)
        
        if (!response.ok) {
          const errorText = await response.text()
          console.error("Error response:", errorText)
          throw new Error(`Failed to fetch asset details: ${response.status} - ${errorText}`)
        }
        
        const data = await response.json()
        console.log("Fetched data:", data)
        setFileData(data)
      } catch (err) {
        console.error('Error fetching asset detail:', err)
        setError(err instanceof Error ? err.message : 'Failed to load asset details')
      } finally {
        setLoading(false)
      }
    }

    if (fileId) {
      fetchAssetDetail()
    }
  }, [fileId])

  // Jika dalam mode popup, gunakan modal overlay
if (isPopup) {
  return (
    <>
      {/* Backdrop blur - TAMBAHKAN onClick DI SINI */}
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 overflow-y-auto bg-black/50 backdrop-blur-md"
      onClick={onBack} // ⬅️ Klik di area luar modal
    />
        
      {/* Popup Modal - Diperkecil max-height dan padding */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 overflow-y-auto pointer-events-none">
        <div
          className="relative w-full max-w-5xl max-h-[85vh] bg-gradient-to-br from-gray-50 via-gray-50 to-gray-100 rounded-3xl overflow-hidden shadow-2xl pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onBack}
            className="absolute top-3 right-3 z-50 h-8 w-8 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm border border-gray-200 text-gray-800 shadow-lg hover:scale-105 transition-all duration-300 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>

          {loading ? (
            <div className="flex items-center justify-center min-h-[300px]">
              <div className="text-center">
                <Loader2 className="h-10 w-10 animate-spin text-gray-600 mx-auto mb-3" />
                <p className="text-gray-600 font-medium text-sm">LOADING ASSET DETAILS...</p>
              </div>
            </div>
          ) : error || !fileData ? (
            <div className="flex items-center justify-center min-h-[300px] p-6">
              <div className="text-center max-w-md">
                <AlertCircle className="h-12 w-12 text-gray-500 mx-auto mb-3" />
                <h2 className="text-xl font-bold text-gray-800 mb-2">ERROR LOADING ASSET</h2>
                <p className="text-gray-600 mb-4 text-sm">{error || "Asset not found"}</p>
                <button
                  onClick={onBack}
                  className="px-5 py-2 bg-gray-800 text-white rounded-xl font-medium hover:bg-gray-900 transition-colors text-sm"
                >
                  BACK TO ASSETS
                </button>
              </div>
            </div>
          ) : (
            <ModalContent fileData={fileData} onBack={onBack} />
          )}
        </div>
      </div>
    </>
  )
}

  // Original full-page view (fallback jika isPopup=false)
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-gray-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">LOADING ASSET DETAILS...</p>
        </div>
      </div>
    )
  }

  if (error || !fileData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-white/95 backdrop-blur-sm rounded-3xl border border-gray-200 shadow-xl">
          <AlertCircle className="h-16 w-16 text-gray-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">ERROR LOADING ASSET</h2>
          <p className="text-gray-600 mb-6">{error || "Asset not found"}</p>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-gray-800 text-white rounded-xl font-medium hover:bg-gray-900 transition-colors"
          >
            BACK TO ASSETS
          </button>
        </div>
      </div>
    )
  }

  return <ModalContent fileData={fileData} onBack={onBack} />
}

// Komponen terpisah untuk konten modal
function ModalContent({ fileData, onBack }: { fileData: AssetDetail; onBack: () => void }) {
  const colorScheme = getStaticColorScheme()
  const statusColors = getStatusColorScheme(fileData.status)
  const [showDepreciationTable, setShowDepreciationTable] = useState(false)
  const [depreciationData, setDepreciationData] = useState<DepreciationData[]>([])
  const [loadingDepreciation, setLoadingDepreciation] = useState(false)
  const [historicalData, setHistoricalData] = useState<HistoricalData[]>([]) // ← TAMBAHKAN STATE INI

  // Fetch depreciation data when table is shown
  useEffect(() => {
    const fetchDepreciationData = async () => {
      if (showDepreciationTable && fileData.id && depreciationData.length === 0) {
        setLoadingDepreciation(true)
        try {
          // Mock data dengan property linked untuk read-only
          const mockData: DepreciationData[] = [
            {
              depreciation_date: "2024-01-31",
              cumulative_depreciation: 1500,
              depreciation: 500,
              residual: 8500,
              linked: true // ← CONTOH DATA READ-ONLY
            },
            {
              depreciation_date: "2024-02-28",
              cumulative_depreciation: 3000,
              depreciation: 1500,
              residual: 7000,
              linked: false // ← CONTOH DATA READ-ONLY
            },
            {
              depreciation_date: "2024-03-31",
              cumulative_depreciation: 4500,
              depreciation: 1500,
              residual: 5500,
              linked: true // ← CONTOH DATA READ-ONLY
            },
            {
              depreciation_date: "2024-04-30",
              cumulative_depreciation: 6000,
              depreciation: 1500,
              residual: 4000,
              linked: false // ← CONTOH DATA READ-ONLY
            }
          ]
          
          setDepreciationData(mockData)
        } catch (error) {
          console.error('Error fetching depreciation data:', error)
        } finally {
          setLoadingDepreciation(false)
        }
      }
    }

    fetchDepreciationData()
  }, [showDepreciationTable, fileData.id])

  // Fetch historical data
// Fetch historical data (REAL dari DB)
useEffect(() => {
  const fetchHistoricalData = async () => {
    const serial = fileData?.serial_number
    if (!serial) return

    try {
      const res = await fetch(`/api/history/${encodeURIComponent(serial)}`)
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`GET /api/history/${serial} failed: ${res.status} - ${text}`)
      }

      const rows = await res.json()

      // rows dari DB: { id, serial_number, event_type, description, created_by, created_at }
      const mapped: HistoricalData[] = (rows || []).map((r: any) => ({
        id: String(r.id),
        date: r.created_at ? new Date(r.created_at).toLocaleString() : "-",
        action: r.event_type ?? "EVENT",
        user: r.created_by ?? "-",
        description: r.description ?? "-",
        formId: r.form_id,
        formType: r.form_type,
      }))

      setHistoricalData(mapped)
    } catch (error) {
      console.error("Error fetching historical data:", error)
      setHistoricalData([]) // biar ga crash
    }
  }

  fetchHistoricalData()
}, [fileData?.serial_number])

  const handleHistoryClick = (item: HistoricalData) => {
  if (item.formId && item.formType) {
    window.open(`/form/${item.formType}/${item.formId}`, '_blank')
  } else {
    alert("Detail form untuk event ini belum tersedia.")
  }
}

  return (
    <div className="overflow-y-auto max-h-[85vh]">
      {/* Header Section */}
      <div className={`relative bg-gradient-to-r ${colorScheme.headerGradient} py-4 px-4 overflow-hidden`}>
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(${colorScheme.borderColor.replace('border-', '')} 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }}></div>
        </div>

        <div className="max-w-5xl mx-auto relative">
          {/* Device Info Card */}
          <div className={`${colorScheme.cardBg} backdrop-blur-xl rounded-xl p-4 border ${colorScheme.borderColor} shadow-xl`}>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`p-2 rounded-xl ${statusColors.iconBg} ${statusColors.iconColor}`}>
                    <Zap className="h-5 w-5" />
                  </div>
                  <div>
                    <p className={`text-xs opacity-80 mb-1 ${colorScheme.headerText} font-medium`}>
                      ASSET ID: {fileData.id}
                    </p>
                    <h1 className={`text-2xl md:text-3xl font-bold mb-1 ${colorScheme.headerText}`}>
                      {fileData.name.toUpperCase()}
                    </h1>
                    <p className={`text-xs opacity-80 mb-2 ${colorScheme.headerText}`}>
                      SERIAL: {safeUpperCase(fileData.serial_number)} | {fileData.comp || ''} | {safeUpperCase(fileData.model)}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${statusColors.pillBg} border ${statusColors.pillBg.replace('bg-', 'border-').replace(' text-', ' ').split(' ')[0]}`}>
                    {safeUpperCase(fileData.status)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-4 -mt-6 md:-mt-8">
        <Tabs defaultValue="general" className="space-y-4">
          {/* Enhanced Tabs - UBAH GRID MENJADI 4 KOLOM */}
          <div className={`relative ${colorScheme.cardBg} backdrop-blur-sm rounded-xl p-1 border ${colorScheme.borderColor} shadow-lg`}>
            <TabsList className="grid w-full grid-cols-4 bg-transparent p-0"> {/* UBAH DARI 3 KE 4 */}
              <TabsTrigger
                value="general"
                className={cn(
                  "relative rounded-lg py-2.5 font-semibold text-xs transition-all",
                  "text-gray-700",
                  "hover:text-gray-900",
                  "data-[state=active]:bg-white",
                  "data-[state=active]:text-gray-900",
                  "data-[state=active]:shadow-md"
                )}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Info className="h-3.5 w-3.5" />
                  <span className="text-xs">GENERAL INFO</span>
                </div>
              </TabsTrigger>

              <TabsTrigger
                value="accounting"
                className={cn(
                  "relative rounded-lg py-2.5 font-semibold text-xs transition-all",
                  "text-gray-700",
                  "hover:text-gray-900",
                  "data-[state=active]:bg-white",
                  "data-[state=active]:text-gray-900",
                  "data-[state=active]:shadow-md"
                )}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5" />
                  <span className="text-xs">ACCOUNTING</span>
                </div>
              </TabsTrigger>

              <TabsTrigger
                value="specification"
                className={cn(
                  "relative rounded-lg py-2.5 font-semibold text-xs transition-all",
                  "text-gray-700",
                  "hover:text-gray-900",
                  "data-[state=active]:bg-white",
                  "data-[state=active]:text-gray-900",
                  "data-[state=active]:shadow-md"
                )}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5" />
                  <span className="hidden md:inline text-xs">SPECIFICATION</span>
                  <span className="md:hidden text-xs">SPECS</span>
                </div>
              </TabsTrigger>

              {/* TAMBAHKAN TAB HISTORICAL DI SINI */}
              <TabsTrigger
                value="historical"
                className={cn(
                  "relative rounded-lg py-2.5 font-semibold text-xs transition-all",
                  "text-gray-700",
                  "hover:text-gray-900",
                  "data-[state=active]:bg-white",
                  "data-[state=active]:text-gray-900",
                  "data-[state=active]:shadow-md"
                )}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <History className="h-3.5 w-3.5" />
                  <span className="text-xs">HISTORICAL</span>
                </div>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* General Info Tab */}
          <TabsContent value="general" className="space-y-4">
            <div className={`${colorScheme.cardBg} backdrop-blur-sm rounded-2xl p-5 border ${colorScheme.borderColor} shadow-xl`}>
              <div className="flex items-center gap-2 mb-4">
                <div className={`p-2 rounded-lg ${colorScheme.iconBg} ${colorScheme.iconColor}`}>
                  <Info className="h-4 w-4" />
                </div>
                <h2 className={`text-lg font-bold ${colorScheme.textColor}`}>GENERAL INFORMATION</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                <InfoFieldEnhanced 
                  label="CURRENT USER" 
                  value={fileData.general_information.cur_user}
                  icon={iconMap["CURRENT USER"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="SUB LOCATION" 
                  value={fileData.general_information.sub_location}
                  icon={iconMap["SUB LOCATION"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="ANYDESK ID" 
                  value={fileData.general_information.anydesk_id}
                  icon={iconMap["ANYDESK ID"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="WINDOWS VERSION" 
                  value={fileData.general_information.windows_version}
                  icon={iconMap["WINDOWS VERSION"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="DEPLOYMENT DATE" 
                  value={fileData.general_information.deployment_date?.split("T")[0] || ""}
                  icon={iconMap["DEPLOYMENT DATE"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="CONDITION" 
                  value={fileData.general_information.condition}
                  icon={iconMap["CONDITION"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="OPERATING SYSTEM" 
                  value={fileData.general_information.operating_system}
                  icon={iconMap["OPERATING SYSTEM"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="LOCATION" 
                  value={fileData.general_information.location}
                  icon={iconMap["LOCATION"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="USER HOLD" 
                  value={fileData.general_information.user_hold}
                  icon={iconMap["USER HOLD"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="WINDOWS KEY" 
                  value={fileData.general_information.windows_key}
                  icon={iconMap["WINDOWS KEY"]}
                  colorScheme={colorScheme}
                  colSpan="md:col-span-2 lg:col-span-3"
                />
              </div>
            </div>
          </TabsContent>

          {/* Specification Tab */}
          <TabsContent value="specification" className="space-y-4">
            <div className={`${colorScheme.cardBg} backdrop-blur-sm rounded-2xl p-5 border ${colorScheme.borderColor} shadow-xl`}>
              <div className="flex items-center gap-2 mb-4">
                <div className={`p-2 rounded-lg ${colorScheme.iconBg} ${colorScheme.iconColor}`}>
                  <Cpu className="h-4 w-4" />
                </div>
                <h2 className={`text-lg font-bold ${colorScheme.textColor}`}>HARDWARE SPECIFICATIONS</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                <InfoFieldEnhanced 
                  label="PROCESSOR" 
                  value={fileData.specification.processor}
                  icon={iconMap["PROCESSOR"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="GENERATION" 
                  value={fileData.specification.generation}
                  icon={iconMap["GENERATION"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="GRAPHICS (VGA)" 
                  value={fileData.specification.vga}
                  icon={iconMap["GRAPHICS (VGA)"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="RAM" 
                  value={fileData.specification.ram}
                  icon={iconMap["RAM"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="STORAGE" 
                  value={fileData.specification.storage}
                  icon={iconMap["STORAGE"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="DISPLAY" 
                  value={fileData.specification.display}
                  icon={iconMap["DISPLAY"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="ACCESSORIES" 
                  value={fileData.specification.accessories}
                  icon={iconMap["ACCESSORIES"]}
                  colorScheme={colorScheme}
                />
                <InfoFieldEnhanced 
                  label="ADDITIONAL RAM" 
                  value={fileData.specification.additional_ram}
                  icon={iconMap["ADDITIONAL RAM"]}
                  colorScheme={colorScheme}
                />
              </div>
            </div>
          </TabsContent>

          {/* Accounting Tab */}
          <TabsContent value="accounting" className="space-y-4">
            <div className={`${colorScheme.cardBg} backdrop-blur-sm rounded-2xl p-5 border ${colorScheme.borderColor} shadow-xl`}>
              <div className="flex items-center gap-2 mb-4">
                <div className={`p-2 rounded-lg ${colorScheme.iconBg} ${colorScheme.iconColor}`}>
                  <DollarSign className="h-4 w-4" />
                </div>
                <h2 className={`text-lg font-bold ${colorScheme.textColor}`}>FINANCIAL INFORMATION</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <AccountingCard
                  title="COST"
                  value={formatRupiah(fileData.accounting.cost)}
                  icon={<DollarSign className="h-5 w-5" />}
                  gradient="from-gray-50 to-gray-100"
                  border="border-gray-200"
                  textColor="text-gray-700"
                  iconBg="bg-gray-500"
                  colorScheme={colorScheme}
                />
                <AccountingCard
                  title="YEAR PURCHASED"
                  value={fileData.accounting.year_purchased}
                  icon={<Calendar className="h-5 w-5" />}
                  gradient="from-gray-50 to-gray-100"
                  border="border-gray-200"
                  textColor="text-gray-700"
                  iconBg="bg-gray-500"
                  colorScheme={colorScheme}
                />
                <AccountingCard
                  title="DEVICE LIFETIME (YEAR)"
                  value={fileData.accounting.device_lifetime}
                  icon={<Clock className="h-5 w-5" />}
                  gradient="from-gray-50 to-gray-100"
                  border="border-gray-200"
                  textColor="text-gray-700"
                  iconBg="bg-gray-500"
                  colorScheme={colorScheme}
                />
                <AccountingCard
                  title="COMPANY (BUY)"
                  value={fileData.accounting.company}
                  icon={<Building className="h-5 w-5" />}
                  gradient="from-gray-50 to-gray-100"
                  border="border-gray-200"
                  textColor="text-gray-700"
                  iconBg="bg-gray-500"
                  colorScheme={colorScheme}
                />
              </div>

              {/* Depreciation Table Card */}
              <div className="mt-4">
                <div 
                  className={`relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 border ${colorScheme.borderColor} shadow-md transition-all duration-300 hover:shadow-lg hover:scale-[1.01] overflow-hidden cursor-pointer`}
                  onClick={() => setShowDepreciationTable(!showDepreciationTable)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${colorScheme.iconBg} ${colorScheme.iconColor}`}>
                        <Table className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700 text-sm">DEPRECIATION TABLE</h3>
                        <p className="text-xs text-gray-500 mt-1">Click to {showDepreciationTable ? 'hide' : 'show'} depreciation details</p>
                      </div>
                    </div>
                    <ChevronDown className={`h-5 w-5 text-gray-500 transition-transform ${showDepreciationTable ? 'rotate-180' : ''}`} />
                  </div>

                  {showDepreciationTable && (
                    <div className="mt-4 border-t border-gray-200 pt-4">
                      {loadingDepreciation ? (
                        <div className="text-center py-4">
                          <Loader2 className="h-5 w-5 animate-spin text-gray-500 mx-auto mb-2" />
                          <p className="text-gray-500 text-sm">Loading depreciation data...</p>
                        </div>
                      ) : depreciationData.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="bg-gray-50">
                                <th className="py-2 px-3 text-left font-semibold text-gray-700 border-b border-gray-200">Depreciation Date</th>
                                <th className="py-2 px-3 text-left font-semibold text-gray-700 border-b border-gray-200">Cumulative Depreciation</th>
                                <th className="py-2 px-3 text-left font-semibold text-gray-700 border-b border-gray-200">Depreciation</th>
                                <th className="py-2 px-3 text-left font-semibold text-gray-700 border-b border-gray-200">Residual</th>
                                <th className="py-2 px-3 text-left font-semibold text-gray-700 border-b border-gray-200">Linked</th>
                              </tr>
                            </thead>
                            <tbody>
                              {depreciationData.map((item, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                  <td className="py-2 px-3 border-b border-gray-100">{item.depreciation_date}</td>
                                  <td className="py-2 px-3 border-b border-gray-100">
                                    ${item.cumulative_depreciation.toLocaleString()}
                                  </td>
                                  <td className="py-2 px-3 border-b border-gray-100">
                                    ${item.depreciation.toLocaleString()}
                                  </td>
                                  <td className="py-2 px-3 border-b border-gray-100">
                                    ${item.residual.toLocaleString()}
                                  </td>
                                  <td className="py-2 px-3 border-b border-gray-100">
                                    {/* CHECKBOX READ-ONLY */}
                                    <div className="flex items-center justify-center">
                                      <input
                                        type="checkbox"
                                        checked={item.linked || false}
                                        readOnly
                                        disabled
                                        className="h-4 w-4 text-blue-600 rounded border-gray-300 bg-gray-100 cursor-not-allowed"
                                      />
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <p className="text-gray-500 text-sm">No depreciation data available</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAMBAHKAN TAB HISTORICAL DI SINI */}
          <TabsContent value="historical" className="space-y-4">
            <div className={`${colorScheme.cardBg} backdrop-blur-sm rounded-2xl p-5 border ${colorScheme.borderColor} shadow-xl`}>
              <div className="flex items-center gap-2 mb-4">
                <div className={`p-2 rounded-lg ${colorScheme.iconBg} ${colorScheme.iconColor}`}>
                  <History className="h-4 w-4" />
                </div>
                <h2 className={`text-lg font-bold ${colorScheme.textColor}`}>ASSET HISTORY</h2>
              </div>
              
              <div className="space-y-3">
                {historicalData.length > 0 ? (
                  historicalData.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleHistoryClick(item)}
                      className={`relative bg-white/80 backdrop-blur-sm border ${colorScheme.borderColor} rounded-lg p-4 transition-all duration-300 hover:shadow-md overflow-hidden cursor-pointer group`}
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg ${colorScheme.iconBg} ${colorScheme.iconColor}`}>
                              <Clock className="h-4 w-4" />
                            </div>
                            <div className="flex-1">
                              <div className="flex flex-col md:flex-row md:items-center justify-between mb-2">
                                <h3 className="font-bold text-gray-800 text-sm">{item.action}</h3>
                                <span className="text-xs text-gray-500 mt-1 md:mt-0">{item.date}</span>
                              </div>
                              <p className="text-sm text-gray-700 mb-2">{item.description}</p>
                              <div className="flex items-center gap-2 text-xs">
                                <span className="text-gray-600">By: <span className="font-semibold">{item.user}</span></span>
                                {item.previous_value && item.new_value && (
                                  <span className="text-gray-500">
                                    Changed from <span className="font-medium text-rose-600">{item.previous_value}</span> to <span className="font-medium text-emerald-600">{item.new_value}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        {/* Ikon panah di kanan */}
                        <div className="flex items-center justify-end md:justify-center">
                          <ChevronDown className="h-4 w-4 text-gray-400 rotate-[-90deg] group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 text-sm">No historical data available</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer Stats */}
        <div className={`mt-4 ${colorScheme.cardBg} backdrop-blur-sm rounded-xl p-4 border ${colorScheme.borderColor} shadow-xl`}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div className="text-center">
              <div className={`text-xl ${colorScheme.textColor}`}>💻</div>
              <p className="text-xs text-gray-600 mt-1">IT DEVICE</p>
              <p className="text-xs font-bold text-gray-800">{safeUpperCase(fileData.device_name)}</p>
            </div>
            <div className="text-center">
              <div className={`text-xl ${colorScheme.textColor}`}>📅</div>
              <p className="text-xs text-gray-600 mt-1">DEPLOYMENT</p>
              <p className="text-xs font-bold text-gray-800">
                {fileData.general_information.deployment_date?.split("T")[0] || ""}
              </p>
            </div>
            <div className="text-center">
              <div className={`text-xl ${colorScheme.textColor}`}>🏢</div>
              <p className="text-xs text-gray-600 mt-1">LOCATION</p>
              <p className="text-xs font-bold text-gray-800">{safeUpperCase(fileData.general_information.location)}</p>
            </div>
            <div className="text-center">
              <div className={`text-xl ${colorScheme.textColor}`}>👤</div>
              <p className="text-xs text-gray-600 mt-1">CURRENT USER</p>
              <p className="text-xs font-bold text-gray-800">{safeUpperCase(fileData.general_information.cur_user)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// InfoFieldEnhanced
function InfoFieldEnhanced({ 
  label, 
  value, 
  icon, 
  colorScheme,
  colSpan = ""
}: { 
  label: string; 
  value: string; 
  icon?: React.ReactNode;
  colorScheme: ReturnType<typeof getStaticColorScheme>;
  colSpan?: string;
}) {
  return (
    <div className={`group ${colSpan}`}>
      <div className={`relative bg-white/80 backdrop-blur-sm border ${colorScheme.borderColor} rounded-lg p-4 transition-all duration-300 hover:shadow-md hover:scale-[1.01] overflow-hidden min-h-[70px]`}>
        <div className={`absolute top-0 right-0 w-12 h-12 ${colorScheme.iconBg} rounded-full -translate-y-6 translate-x-6 opacity-20`}></div>
        
        <div className="relative flex items-start gap-3">
          <div className={`p-2 rounded-lg ${colorScheme.iconBg} ${colorScheme.iconColor} flex-shrink-0`}>
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
              {label}
            </p>
            <p className={`text-sm font-bold ${colorScheme.textColor} truncate`}>
              {safeUpperCase(value)}
            </p>
          </div>
        </div>
        
        <div className={`absolute bottom-0 left-0 w-0 h-0.5 ${colorScheme.iconBg} transition-all duration-300 group-hover:w-full`}></div>
      </div>
    </div>
  )
}

// AccountingCard
function AccountingCard({ 
  title, 
  value, 
  icon, 
  gradient, 
  border, 
  textColor, 
  iconBg,
  colorScheme
}: { 
  title: string; 
  value: string; 
  icon: React.ReactNode;
  gradient: string;
  border: string;
  textColor: string;
  iconBg: string;
  colorScheme: ReturnType<typeof getStaticColorScheme>;
}) {
  return (
    <div className={`relative bg-gradient-to-br ${gradient} rounded-lg p-4 border ${border} shadow-md transition-all duration-300 hover:shadow-lg hover:scale-[1.01] overflow-hidden min-h-[90px]`}>
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(${colorScheme.borderColor.replace('border-', '')} 1px, transparent 1px)`,
          backgroundSize: '20px 20px'
        }}></div>
      </div>
      
      <div className="relative">
        <div className="flex items-center gap-3 mb-3">
          <div className={`p-2 rounded-lg ${iconBg} text-white`}>
            {icon}
          </div>
          <h3 className={`font-semibold ${textColor} text-sm`}>{title}</h3>
        </div>
        <p className={`text-xl font-bold ${textColor}`}>{safeUpperCase(value)}</p>
      </div>
    </div>
  )
}