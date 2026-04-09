"use client"

import React, { useState, useEffect } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ArrowLeft, CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import SignaturePad from "@/components/signaturepad"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/* ================= COMPANY DATA ================= */
const COMPANY_DATA = {
  OVN: {
    name: "PT OMIKRON VITA NATURA",
    shortName: "OVN",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    logoPath: "/OVN.png",
  },
  SCB: {
    name: "PT SERIBU CITA BAYANAKA",
    shortName: "SCB",
    color: "text-green-600",
    bgColor: "bg-green-50",
    logoPath: "/SCB.png",
  },
  GFN: {
    name: "PT GANEETA FORMULA NUSANTARA",
    shortName: "GFN",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    logoPath: "/GFN.png",
  },
} as const

type CompanyKey = keyof typeof COMPANY_DATA
type FormType = "handover" | "takeover"

/* ================= KOMPONEN HEADER PAGE ================= */
const PageHeader = ({ rightAction }: { rightAction?: React.ReactNode }) => {
  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div className="flex items-start gap-4">
        <BackButton />

        <div>
          <h1 className="text-3xl font-bold leading-tight">FORM HISTORICAL</h1>
          <p className="text-muted-foreground">Manage asset handover and takeover forms</p>
        </div>
      </div>

      {rightAction ? <div className="mt-1">{rightAction}</div> : null}
    </div>
  )
}

/* ================= KOMPONEN COMPANY HEADER UNTUK TAB ================= */
const CompanyTabHeader = ({
  company,
  formType,
  status,
  onStatusChange,
}: {
  company: CompanyKey
  formType: FormType
  status?: string
  onStatusChange?: (value: string) => void
}) => {
  const companyData = COMPANY_DATA[company]
  const formTitle = formType === "handover" ? "HANDOVER REPORT (IT)" : "TAKEOVER REPORT (IT)"

  const getStatusColorClass = (val: string) => {
    switch (val) {
      case "ACTIVE":
        return "bg-white text-black border-gray-300"
      case "FOR CUSTOMER":
        return "bg-green-500 text-white border-green-600"
      case "ON HOLD":
        return "bg-yellow-500 text-white border-yellow-600"
      case "IDLE/READY TO DEPLOY":
        return "bg-blue-500 text-white border-blue-600"
      case "BROKEN/LOST":
        return "bg-red-500 text-white border-red-600"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
    }
  }

  return (
    <div className="w-full mb-8">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{formTitle}</h1>
      </div>

      <div className="w-full bg-white border rounded-xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-lg flex items-center justify-center border overflow-hidden bg-white">
              <Image
                src={companyData.logoPath}
                alt={`${companyData.name} Logo`}
                width={64}
                height={64}
                className="object-contain p-1"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.style.display = "none"
                  const fallback = document.getElementById(`fallback-${company}`)
                  if (fallback) fallback.style.display = "flex"
                }}
              />
              <div
                id={`fallback-${company}`}
                className={`hidden w-full h-full items-center justify-center ${companyData.bgColor}`}
              >
                <span className={`text-lg font-bold ${companyData.color}`}>{companyData.shortName}</span>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800">{companyData.shortName}</h3>
              <p className="text-sm text-gray-600">{companyData.name}</p>
            </div>
          </div>

          <div className="text-center md:text-right">
            <Select value={status} onValueChange={onStatusChange}>
              <SelectTrigger className={`w-[220px] ${getStatusColorClass(status || "")}`}>
                <SelectValue placeholder="Pilih status" />
              </SelectTrigger>

              <SelectContent>
                {formType === "handover" ? (
                  <>
                    <SelectItem value="ACTIVE" className="bg-white text-black">
                      Active
                    </SelectItem>
                    <SelectItem value="FOR CUSTOMER" className="bg-green-500 text-white">
                      For Customer
                    </SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="ACTIVE" className="bg-white text-black">
                      Active
                    </SelectItem>
                    <SelectItem value="ON HOLD" className="bg-yellow-500 text-white">
                      On Hold
                    </SelectItem>
                    <SelectItem value="IDLE/READY TO DEPLOY" className="bg-blue-500 text-white">
                      Idle/Ready to Deploy
                    </SelectItem>
                    <SelectItem value="BROKEN/LOST" className="bg-red-500 text-white">
                      Broken/Lost
                    </SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ================= KOMPONEN COMPANY SELECTOR ================= */
const CompanySelector = ({
  selectedCompany,
  onCompanyChange,
}: {
  selectedCompany: CompanyKey
  onCompanyChange: (value: CompanyKey) => void
}) => {
  return (
    <div className="flex justify-end mb-6">
      <Select value={selectedCompany} onValueChange={(v) => onCompanyChange(v as CompanyKey)}>
        <SelectTrigger className="w-[240px]">
          <SelectValue placeholder="Select company" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="OVN">PT OMIKRON VITA NATURA (OVN)</SelectItem>
          <SelectItem value="SCB">PT SERIBU CITA BAYANAKA (SCB)</SelectItem>
          <SelectItem value="GFN">PT GANEETA FORMULA NUSANTARA (GFN)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

/* ================= BACK BUTTON ================= */
const BackButton = () => {
  const router = useRouter()

  const handleBack = () => {
    if (window.history.length > 1) router.back()
    else router.push("/")
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="mt-1 flex h-10 w-10 items-center justify-center rounded-md border hover:bg-gray-100"
      aria-label="Back"
      title="Back"
    >
      ←
    </button>
  )
}

const HeaderSubmitButton = ({ formType }: { formType: FormType }) => {
  const targetFormId = formType === "handover" ? "handover-form" : "takeover-form"

  return (
    <button
      type="submit"
      form={targetFormId}
      className="h-10 px-4 rounded-md border hover:bg-gray-100"
    >
      {formType === "handover" ? "Submit Handover" : "Submit Takeover"}
    </button>
  )
}

/* ================= HALAMAN UTAMA ================= */
export default function FormHistoricalPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<FormType>("handover")
  const [selectedCompany, setSelectedCompany] = useState<CompanyKey>("OVN")

  // State untuk form handover
  const [handoverEmployeeQuery, setHandoverEmployeeQuery] = useState("")
  const [handoverEmployeeSuggestions, setHandoverEmployeeSuggestions] = useState<string[]>([])
  const [handoverShowEmployeeDropdown, setHandoverShowEmployeeDropdown] = useState(false)
  const [handoverEmployeeDevices, setHandoverEmployeeDevices] = useState<any[]>([])
  const [handoverShowDeviceDropdown, setHandoverShowDeviceDropdown] = useState(false)
  const [handoverDate, setHandoverDate] = useState<Date>()
  const [handoverTime, setHandoverTime] = useState("")
  const [handoverAssetStatus, setHandoverAssetStatus] = useState<string>("")

  // State untuk form takeover
  const [takeoverEmployeeQuery, setTakeoverEmployeeQuery] = useState("")
  const [takeoverEmployeeSuggestions, setTakeoverEmployeeSuggestions] = useState<string[]>([])
  const [takeoverShowEmployeeDropdown, setTakeoverShowEmployeeDropdown] = useState(false)
  const [takeoverEmployeeDevices, setTakeoverEmployeeDevices] = useState<any[]>([])
  const [takeoverShowDeviceDropdown, setTakeoverShowDeviceDropdown] = useState(false)
  const [takeoverDate, setTakeoverDate] = useState<Date>()
  const [takeoverTime, setTakeoverTime] = useState("")
  const [takeoverAssetStatus, setTakeoverAssetStatus] = useState<string>("") // State untuk status

  // State untuk form handover
  const [handoverData, setHandoverData] = useState({
    employee: "",
    takenOverBy: "it1",
    department: "",
    section: "",
    itemName: "",
    processor: "",
    ram: "",
    storage: "",
    display: "",
    serialNumber: "",
    notes: "",
    place: "office-main",
    itName: "",
    employeeName: "",
    itSignature: "",
    employeeSignature: "",
  })

  // State untuk form takeover
  const [takeoverData, setTakeoverData] = useState({
    employee: "",
    takenOverBy: "it1",
    department: "",
    section: "",
    itemName: "",
    processor: "",
    ram: "",
    storage: "",
    display: "",
    serialNumber: "",
    notes: "",
    place: "office-main",
    itName: "",
    employeeName: "",
    itSignature: "",
    employeeSignature: "",
  })

  // Simpan company yang dipilih ke localStorage
  useEffect(() => {
    const savedCompany = localStorage.getItem("selectedCompany") as CompanyKey | null
    if (savedCompany && COMPANY_DATA[savedCompany]) {
      setSelectedCompany(savedCompany)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("selectedCompany", selectedCompany)
  }, [selectedCompany])

  const handleCompanyChange = (company: CompanyKey) => {
    setSelectedCompany(company)
  }

  // Handle input change
  const handleHandoverInputChange = (field: string, value: any) => {
    setHandoverData((prev) => ({ ...prev, [field]: value }))
  }

  const handleTakeoverInputChange = (field: string, value: any) => {
    setTakeoverData((prev) => ({ ...prev, [field]: value }))
  }

  // ========== AUTOCOMPLETE HANDOVER ==========
  useEffect(() => {
    const q = handoverEmployeeQuery.trim()
    if (q.length < 2) {
      setHandoverEmployeeSuggestions([])
      setHandoverShowEmployeeDropdown(false)
      return
    }

    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/employees/search?q=${encodeURIComponent(q)}`)
        if (!res.ok) return

        const names = await res.json()
        setHandoverEmployeeSuggestions(Array.isArray(names) ? names : [])
        setHandoverShowEmployeeDropdown(true)
      } catch (e) {
        console.error(e)
      }
    }, 300)

    return () => clearTimeout(t)
  }, [handoverEmployeeQuery])

  const pickEmployeeHandover = async (name: string) => {
  handleHandoverInputChange("employee", name)
  setHandoverEmployeeQuery(name)
  setHandoverEmployeeSuggestions([])
  setHandoverShowEmployeeDropdown(false)

  // reset device list dulu
  setHandoverEmployeeDevices([])
  setHandoverShowDeviceDropdown(false)

  // reset department & section dulu
  handleHandoverInputChange("department", "")
  handleHandoverInputChange("section", "")
  }

  const pickSerialHandover = async (serialNumber: string) => {
  setHandoverEmployeeDevices([])
  setHandoverShowDeviceDropdown(false)

  try {
    console.log("📡 Fetching devices (handover) for serial:", serialNumber)
    const res = await fetch(
      `/api/employees/devices?serialNumber=${encodeURIComponent(serialNumber)}`
    )

    if (!res.ok) {
      console.error("❌ API Error:", res.status, await res.text())
      return
    }

    const devices = await res.json()
    console.log("📦 Handover devices data:", devices)

    if (!Array.isArray(devices) || devices.length === 0) {
      setHandoverEmployeeDevices([])
      setHandoverShowDeviceDropdown(false)
      return
    }

    setHandoverEmployeeDevices(devices)
    setHandoverShowDeviceDropdown(true)
  } catch (e) {
    console.error("🔥 Error fetching devices (handover):", e)
  }
}

  // ========== AUTOCOMPLETE TAKEOVER ==========
  useEffect(() => {
    const q = takeoverEmployeeQuery.trim()
    if (q.length < 2) {
      setTakeoverEmployeeSuggestions([])
      setTakeoverShowEmployeeDropdown(false)
      return
    }

    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/employees/search?q=${encodeURIComponent(q)}`)
        if (!res.ok) return

        const names = await res.json()
        setTakeoverEmployeeSuggestions(Array.isArray(names) ? names : [])
        setTakeoverShowEmployeeDropdown(true)
      } catch (e) {
        console.error(e)
      }
    }, 300)

    return () => clearTimeout(t)
  }, [takeoverEmployeeQuery])

  const pickEmployeeTakeover = async (name: string) => {
    handleTakeoverInputChange("employee", name)
    setTakeoverEmployeeQuery(name)
    setTakeoverEmployeeSuggestions([])
    setTakeoverShowEmployeeDropdown(false)

    // reset device list
    setTakeoverEmployeeDevices([])
    setTakeoverShowDeviceDropdown(false)
    setTakeoverAssetStatus("")

    // reset field terkait device
    handleTakeoverInputChange("department", "")
    handleTakeoverInputChange("section", "")
  }

  const pickSerialTakeover = async (serialNumber: string) => {
    setTakeoverEmployeeDevices([])
    setTakeoverShowDeviceDropdown(false)
    setTakeoverAssetStatus("")

    try {
      console.log("📡 Fetching devices (takeover) for serial:", serialNumber)

      const res = await fetch(
        `/api/employees/devices?serialNumber=${encodeURIComponent(serialNumber)}`
      )

      if (!res.ok) {
        console.error("❌ API Error:", res.status, await res.text())
        return
      }

      const devices = await res.json()
      console.log("📦 Takeover devices data:", devices)

      if (!Array.isArray(devices) || devices.length === 0) {
        setTakeoverEmployeeDevices([])
        setTakeoverShowDeviceDropdown(false)
        return
      }

      setTakeoverEmployeeDevices(devices)
      setTakeoverShowDeviceDropdown(true)
    } catch (e) {
      console.error("🔥 Error fetching devices (takeover):", e)
    }
  }

const deriveAssetMeta = (itemName: string) => {
  const clean = (itemName || "").trim().replace(/\s+/g, " ")
  const deviceName = clean ? clean.split(" ")[0] : ""
  const model = clean
  return { deviceName, model }
}

  // Submit handover
  const handleSubmitHandover = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!handoverData.itSignature || !handoverData.employeeSignature) {
      alert("Signature IT dan Employee wajib diisi")
      return
    }

    try {
      const { deviceName, model } = deriveAssetMeta(handoverData.itemName)
      const formData = {
        ...handoverData,
        deviceName,
        model,
        subject: "Device Handover",
        company: selectedCompany,
        handoverDate: handoverDate?.toISOString(),
        handoverTime,
        status: handoverAssetStatus,
        createdBy: "user",
      }

      const response = await fetch("/api/handover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const text = await response.text()

      if (!response.ok) {
        console.error("HANDOVER API FAILED:", response.status, text)
        alert(`Failed: ${response.status} - ${text}`)
        return
      }

      if (response.ok) {
        alert("Handover form submitted successfully!")

        await fetch("/api/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serialNumber: handoverData.serialNumber,
            eventType: "HANDOVER",
            description: `Device handover to ${handoverData.employee}`,
            createdBy: handoverData.takenOverBy,
          }),
        })

        setHandoverData({
          employee: "",
          takenOverBy: "",
          department: "",
          section: "",
          itemName: "",
          processor: "",
          ram: "",
          storage: "",
          display: "",
          serialNumber: "",
          notes: "",
          place: "office-main",
          itName: "",
          employeeName: "",
          itSignature: "",
          employeeSignature: "",
        })

        setHandoverDate(undefined)
        setHandoverTime("")
        setHandoverEmployeeQuery("")
      } else {
        alert("Failed to submit handover form")
      }
    } catch (error) {
      console.error("Error submitting form:", error)
      alert("Error submitting form")
    }
  }

  // Submit takeover
  const handleSubmitTakeover = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!takeoverData.itSignature || !takeoverData.employeeSignature) {
      alert("Signature IT dan Employee wajib diisi")
      return
    }

    try {
      const { deviceName, model } = deriveAssetMeta(takeoverData.itemName)
      const formData = {
        ...takeoverData,
        deviceName,
        model,
        subject: "Device Takeover",
        company: selectedCompany,
        takeoverDate: takeoverDate?.toISOString(),
        takeoverTime,
        status: takeoverAssetStatus, // ✅ status dari dropdown
        createdBy: "user",
      }

      const response = await fetch("/api/takeover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        alert("Takeover form submitted successfully!")

        await fetch("/api/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serialNumber: takeoverData.serialNumber,
            eventType: "TAKEOVER",
            description: `Device takeover from ${takeoverData.employee}`,
            createdBy: takeoverData.takenOverBy,
          }),
        })

        if (!takeoverData.serialNumber) {
          alert("Serial Number wajib diisi")
          return
        }

        setTakeoverData({
          employee: "",
          takenOverBy: "it1",
          itemName: "",
          department: "",
          section: "",
          processor: "",
          ram: "",
          storage: "",
          display: "",
          serialNumber: "",
          notes: "",
          place: "office-main",
          itName: "",
          employeeName: "",
          itSignature: "",
          employeeSignature: "",
        })

        setTakeoverDate(undefined)
        setTakeoverTime("")
        setTakeoverEmployeeQuery("")
        setTakeoverEmployeeDevices([])
        setTakeoverShowDeviceDropdown(false)
        setTakeoverAssetStatus("")
      } else {
        alert("Failed to submit takeover form")
      }
    } catch (error) {
      console.error("Error submitting form:", error)
      alert("Error submitting form")
    }
  }

  // Save draft (POST ke endpoint yg sama, status draft)
  const handleSaveDraft = async (formType: FormType) => {
    try {
      const subjectValue = formType === "handover" ? "Device Handover" : "Device Takeover"
      const currentData = formType === "handover" ? handoverData : takeoverData

      const formData: any = {
        ...currentData,
        subject: subjectValue,
        company: selectedCompany,
        status: "draft",
        createdBy: "user",
      }

      if (formType === "handover") {
        formData.handoverDate = handoverDate?.toISOString()
        formData.handoverTime = handoverTime
      } else {
        formData.takeoverDate = takeoverDate?.toISOString()
        formData.takeoverTime = takeoverTime
        formData.status = takeoverAssetStatus // ✅ untuk draft takeover
      }

      const endpoint = formType === "handover" ? "/api/handover" : "/api/takeover"

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        alert(`${formType === "handover" ? "Handover" : "Takeover"} form saved as draft!`)
      } else {
        alert(`Failed to save ${formType} form as draft`)
      }
    } catch (error) {
      console.error("Error saving draft:", error)
      alert("Error saving draft")
    }
  }

  // Print
  const handlePrintForm = () => {
    window.print()
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <PageHeader rightAction={<HeaderSubmitButton formType={activeTab} />} />

        <CompanySelector selectedCompany={selectedCompany} onCompanyChange={handleCompanyChange} />

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as FormType)} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="handover">FORM HANDOVER</TabsTrigger>
            <TabsTrigger value="takeover">FORM TAKEOVER</TabsTrigger>
          </TabsList>

          {/* ================= FORM HANDOVER ================= */}
          <TabsContent value="handover">
            <CompanyTabHeader       
            company={selectedCompany}
            formType="handover"
            status={handoverAssetStatus}
            onStatusChange={setHandoverAssetStatus}
            />

            <Card>
              <CardContent className="pt-6">
                <form id="handover-form" onSubmit={handleSubmitHandover} className="space-y-8">
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold border-b pb-2">DEVICE TAKEOVER DETAILS</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Subject */}
                      <div className="space-y-2">
                        <Label htmlFor="subject-handover">Subject</Label>
                        <Input id="subject-handover" value="Device Handover" readOnly />
                      </div>

                      {/* Employee */}
                      <div className="space-y-2">
                        <Label htmlFor="employee-handover">Employee</Label>
                        <div className="relative">
                          <Input
                            id="employee-handover"
                            value={handoverData.employee}
                            onChange={(e) => {
                              const v = e.target.value
                              handleHandoverInputChange("employee", v)
                              setHandoverEmployeeQuery(v)
                              setHandoverShowEmployeeDropdown(true)
                              // reset device list saat ngetik
                              setHandoverEmployeeDevices([])
                              setHandoverShowDeviceDropdown(false)
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                const name = handoverData.employee.trim()
                                if (name.length >= 2) pickEmployeeHandover(name)
                              }
                            }}
                            onBlur={() => {
                              setTimeout(() => {
                                const name = handoverData.employee.trim()
                                if (name.length >= 2) pickEmployeeHandover(name)
                              }, 150)
                            }}
                            autoComplete="off"
                            placeholder="Enter employee name"
                          />
                          {handoverShowEmployeeDropdown && handoverEmployeeSuggestions.length > 0 && (
                            <div className="absolute z-50 mt-1 w-full rounded-md border bg-white shadow">
                              {handoverEmployeeSuggestions.map((name) => (
                                <button
                                  key={name}
                                  type="button"
                                  className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
                                  onClick={() => pickEmployeeHandover(name)}
                                >
                                  {name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Department - kolom baru */}
                      <div className="space-y-2">
                        <Label htmlFor="department-handover">Department</Label>
                        <Input
                          id="department-handover"
                          value={handoverData.department}
                          onChange={(e) => handleHandoverInputChange("department", e.target.value)}
                          placeholder="e.g., IT, HR, GA, Finance"
                        />
                      </div>

                      {/* Section - kolom baru */}
                      <div className="space-y-2">
                        <Label htmlFor="section-handover">Section</Label>
                        <Input
                          id="section-handover"
                          value={handoverData.section}
                          onChange={(e) => handleHandoverInputChange("section", e.target.value)}
                          placeholder="e.g., Support, Infrastructure"
                        />
                      </div>

                      {/* Taken Over By (IT Officer) - md:col-span-2 agar lebar penuh */}
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="taken-over-by-handover">Taken Over By (IT Officer)</Label>
                        <Select
                          value={handoverData.takenOverBy}
                          onValueChange={(value) => handleHandoverInputChange("takenOverBy", value)}
                        >
                          <SelectTrigger id="taken-over-by-handover">
                            <SelectValue placeholder="Select IT Officer" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="it1">Junita Ruth Veron - IT Officer</SelectItem>
                            <SelectItem value="it2">Tholhah Rafi - IT Officer</SelectItem>
                            <SelectItem value="it3">Mukhlis Nur Majid - IT Officer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold border-b pb-2">HANDOVER - ITEM DETAILS</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="item-name-handover">Item Name / Brand Detail</Label>
                        <Input
                          id="item-name-handover"
                          value={handoverData.itemName}
                          onChange={(e) => handleHandoverInputChange("itemName", e.target.value)}
                          placeholder="e.g., Dell Latitude 5440, HP EliteBook 840 G9"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="proc-handover">Processor</Label>
                        <Input
                          id="proc-handover"
                          value={handoverData.processor}
                          onChange={(e) => handleHandoverInputChange("processor", e.target.value)}
                          placeholder="e.g., Intel Core i5, AMD Ryzen 7"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="ram-handover">RAM (GB)</Label>
                        <Input
                          id="ram-handover"
                          value={handoverData.ram}
                          onChange={(e) => handleHandoverInputChange("ram", e.target.value)}
                          placeholder="e.g., 8 GB, 16 GB"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="storage-handover">Storage (GB)</Label>
                        <Input
                          id="storage-handover"
                          value={handoverData.storage}
                          onChange={(e) => handleHandoverInputChange("storage", e.target.value)}
                          placeholder="e.g., 256 GB SSD, 1 TB HDD"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="display-handover">Display</Label>
                        <Input
                          id="display-handover"
                          value={handoverData.display}
                          onChange={(e) => handleHandoverInputChange("display", e.target.value)}
                          placeholder='e.g., 14" FHD, 24" Monitor'
                        />
                      </div>

                     <div className="space-y-2">
                      <Label htmlFor="serial-number-handover">Serial Number</Label>
                      <Input
                        id="serial-number-handover"
                        value={handoverData.serialNumber}
                        onChange={(e) => {
                          const v = e.target.value
                          handleHandoverInputChange("serialNumber", v)
                          setHandoverEmployeeDevices([])
                          setHandoverShowDeviceDropdown(false)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            const serial = handoverData.serialNumber.trim()
                            if (serial.length >= 2) pickSerialHandover(serial)
                          }
                        }}
                        onBlur={() => {
                          setTimeout(() => {
                            const serial = handoverData.serialNumber.trim()
                            if (serial.length >= 2) pickSerialHandover(serial)
                          }, 150)
                        }}
                        placeholder="Enter serial number"
                      />

                      {/* Device list muncul di bawah input serial number */}
                      {handoverShowDeviceDropdown && handoverEmployeeDevices.length > 0 && (
                        <div className="mt-2 rounded-md border bg-white shadow-sm">
                          <div className="px-3 py-2 text-xs font-semibold text-gray-600 border-b">
                            History Device {handoverData.serialNumber} (klik untuk isi otomatis)
                          </div>
                          <div className="max-h-56 overflow-auto">
                            {handoverEmployeeDevices.map((d, idx) => (
                              <button
                                key={idx}
                                type="button"
                                className={`w-full text-left px-3 py-2 hover:bg-gray-50 ${
                                  !d.processor && !d.ram && !d.storage && !d.display
                                    ? "border-l-4 border-yellow-500"
                                    : ""
                                }`}
                                onClick={() => {
                                  handleHandoverInputChange("serialNumber", d.serial_number ?? "")
                                  handleHandoverInputChange("itemName", d.device_name ?? "")
                                  handleHandoverInputChange("processor", d.processor ?? "")
                                  handleHandoverInputChange("ram", d.ram ?? "")
                                  handleHandoverInputChange("storage", d.storage ?? "")
                                  handleHandoverInputChange("display", d.display ?? "")
                                  handleHandoverInputChange("department", d.department ?? "")
                                  handleHandoverInputChange("section", d.section ?? "")
                                  setHandoverShowDeviceDropdown(false)
                                }}
                              >
                                <div className="flex justify-between items-start">
                                  <div>
                                    <div className="text-sm font-semibold">{d.serial_number}</div>
                                    <div className="text-xs text-gray-600">
                                      {(d.device_name || "-")} • {(d.model || "-")} • {(d.comp || "-")}
                                    </div>
                                  </div>
                                  {(!d.processor && !d.ram && !d.storage && !d.display) && (
                                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                      Specs missing
                                    </span>
                                  )}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold border-b pb-2">LOCATION & TIMESTAMP</h3>

                    <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="notes-handover">NOTE</Label>
                        <Textarea
                          id="notes-handover"
                          value={handoverData.notes}
                          onChange={(e) => handleHandoverInputChange("notes", e.target.value)}
                          placeholder="Additional notes or remarks..."
                          rows={4}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="place-handover">Place</Label>
                        <Select value={handoverData.place} onValueChange={(value) => handleHandoverInputChange("place", value)}>
                          <SelectTrigger id="place-handover">
                            <SelectValue placeholder="Select location" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="office-main">Main Office(CITA INDONESIA) - Legok</SelectItem>
                            <SelectItem value="office-branch">Side Office - Nganjuk</SelectItem>
                            <SelectItem value="warehouse-M">Warehouse Medan</SelectItem>
                            <SelectItem value="warehouse-P">Warehouse Palembang</SelectItem>
                            <SelectItem value="warehouse-B">Warehouse Bandung</SelectItem>
                            <SelectItem value="warehouse-S">Warehouse Sidoarjo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="datetime-handover">Date & Time</Label>
                        <div className="flex gap-2">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !handoverDate && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {handoverDate ? format(handoverDate, "PPP") : "Select date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar mode="single" selected={handoverDate} onSelect={setHandoverDate} initialFocus />
                            </PopoverContent>
                          </Popover>

                          <Input
                            type="time"
                            className="w-32"
                            value={handoverTime}
                            onChange={(e) => setHandoverTime(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold border-b pb-2">SIGNATURE SHEET</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4 border rounded-lg p-4">
                        <div className="text-center font-semibold bg-muted py-2 rounded-md">IT TEAM</div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="it-name-handover">Name</Label>
                            <Input
                              id="it-name-handover"
                              value={handoverData.itName}
                              onChange={(e) => handleHandoverInputChange("itName", e.target.value)}
                              placeholder="IT Team member name"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Signature</Label>
                            <SignaturePad
                              value={handoverData.itSignature}
                              onChange={(val) => handleHandoverInputChange("itSignature", val)}
                              height={140}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4 border rounded-lg p-4">
                        <div className="text-center font-semibold bg-muted py-2 rounded-md">EMPLOYEE</div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="employee-name-handover">Name</Label>
                            <Input
                              id="employee-name-handover"
                              value={handoverData.employeeName}
                              onChange={(e) => handleHandoverInputChange("employeeName", e.target.value)}
                              placeholder="Employee name"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>Signature</Label>
                            <SignaturePad
                              value={handoverData.employeeSignature}
                              onChange={(val) => handleHandoverInputChange("employeeSignature", val)}
                              height={140}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ACTIONS DI PALING BAWAH */}
                  <div className="flex justify-end gap-4 pt-6 border-t">
                    <Button type="button" variant="outline" onClick={() => handleSaveDraft("handover")}>
                      Save as Draft
                    </Button>
                    <Button type="button" variant="outline" onClick={handlePrintForm}>
                      Print Form
                    </Button>
                    <Button type="submit" className="bg-red-600 hover:bg-red-700">
                      Submit Handover Form
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ================= FORM TAKEOVER ================= */}
          <TabsContent value="takeover">
            <CompanyTabHeader
              company={selectedCompany}
              formType="takeover"
              status={takeoverAssetStatus}
              onStatusChange={setTakeoverAssetStatus}
            />

            <Card>
              <CardContent className="pt-6">
                <form id="takeover-form" onSubmit={handleSubmitTakeover} className="space-y-8">
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold border-b pb-2">DEVICE TAKEOVER DETAILS</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="subject-takeover">Subject</Label>
                        <Input id="subject-takeover" value="Device Takeover" readOnly />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="employee-takeover">Employee</Label>
                        <div className="relative">
                          <Input
                            id="employee-takeover"
                            value={takeoverData.employee}
                            onChange={(e) => {
                              const v = e.target.value
                              handleTakeoverInputChange("employee", v)
                              setTakeoverEmployeeQuery(v)
                              setTakeoverShowEmployeeDropdown(true)

                              // ✅ reset device list saat ngetik (biar dropdown history gak nyangkut)
                              setTakeoverEmployeeDevices([])
                              setTakeoverShowDeviceDropdown(false)
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                const name = takeoverData.employee.trim()
                                if (name.length >= 2) pickEmployeeTakeover(name) // ✅ panggil fetch devices
                              }
                            }}
                            autoComplete="off"
                            placeholder="Enter employee name"
                          />
                          {takeoverShowEmployeeDropdown && takeoverEmployeeSuggestions.length > 0 && (
                            <div className="absolute z-50 mt-1 w-full rounded-md border bg-white shadow">
                              {takeoverEmployeeSuggestions.map((name) => (
                                <button
                                  key={name}
                                  type="button"
                                  className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
                                  onClick={() => pickEmployeeTakeover(name)}
                                >
                                  {name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        {/* Device list */}
                        {takeoverShowDeviceDropdown && takeoverEmployeeDevices.length > 0 && (
                          <div className="mt-2 rounded-md border bg-white shadow-sm">
                            <div className="px-3 py-2 text-xs font-semibold text-gray-600 border-b">
                              History Device {takeoverData.employee} (klik untuk isi otomatis)
                            </div>
                            <div className="max-h-56 overflow-auto">
                              {takeoverEmployeeDevices.map((d, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  className={`w-full text-left px-3 py-2 hover:bg-gray-50 ${
                                    !d.processor && !d.ram && !d.storage && !d.display
                                      ? "border-l-4 border-yellow-500"
                                      : ""
                                  }`}
                                  onClick={() => {
                                    handleTakeoverInputChange("serialNumber", d.serial_number ?? "")
                                    handleTakeoverInputChange("itemName", d.device_name ?? "")
                                    handleTakeoverInputChange("processor", d.processor ?? "")
                                    handleTakeoverInputChange("ram", d.ram ?? "")
                                    handleTakeoverInputChange("storage", d.storage ?? "")
                                    handleTakeoverInputChange("display", d.display ?? "")
                                    handleTakeoverInputChange("department", d.department ?? "")
                                    handleTakeoverInputChange("section", d.section ?? "")
                                    setTakeoverAssetStatus(d.status ?? "")
                                    setTakeoverShowDeviceDropdown(false)
                                  }}
                                >
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <div className="text-sm font-semibold">{d.serial_number}</div>
                                      <div className="text-xs text-gray-600">
                                        {(d.device_name || "-")} • {(d.model || "-")} • {(d.comp || "-")}
                                      </div>
                                    </div>
                                    {(!d.processor && !d.ram && !d.storage && !d.display) && (
                                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                        Specs missing
                                      </span>
                                    )}
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Department */}
                      <div className="space-y-2">
                        <Label htmlFor="department-takeover">Department</Label>
                        <Input
                          id="department-takeover"
                          value={takeoverData.department}
                          onChange={(e) => handleTakeoverInputChange("department", e.target.value)}
                          placeholder="e.g., IT, HR, GA, Finance"
                        />
                      </div>

                      {/* Section */}
                      <div className="space-y-2">
                        <Label htmlFor="section-takeover">Section</Label>
                        <Input
                          id="section-takeover"
                          value={takeoverData.section}
                          onChange={(e) => handleTakeoverInputChange("section", e.target.value)}
                          placeholder="e.g., Support, Infrastructure"
                        />
                      </div>

                      {/* Taken Over By */}
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="taken-over-by-takeover">Taken Over By (IT Officer)</Label>
                        <Select
                          value={takeoverData.takenOverBy}
                          onValueChange={(value) => handleTakeoverInputChange("takenOverBy", value)}
                        >
                          <SelectTrigger id="taken-over-by-takeover">
                            <SelectValue placeholder="Select IT Officer" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="it1">Junita Ruth Veron - IT Officer</SelectItem>
                            <SelectItem value="it2">Tholhah Rafi - IT Officer</SelectItem>
                            <SelectItem value="it3">Mukhlis Nur Majid - IT Officer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold border-b pb-2">TAKEOVER - ITEM DETAILS</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="item-name-takeover">Item Name / Brand Detail</Label>
                        <Input
                          id="item-name-takeover"
                          value={takeoverData.itemName}
                          onChange={(e) => handleTakeoverInputChange("itemName", e.target.value)}
                          placeholder="e.g., Dell Latitude 5440, HP EliteBook 840 G9"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="proc-takeover">Processor</Label>
                        <Input
                          id="proc-takeover"
                          value={takeoverData.processor}
                          onChange={(e) => handleTakeoverInputChange("processor", e.target.value)}
                          placeholder="e.g., Intel Core i5, AMD Ryzen 7"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="ram-takeover">RAM (GB)</Label>
                        <Input
                          id="ram-takeover"
                          value={takeoverData.ram}
                          onChange={(e) => handleTakeoverInputChange("ram", e.target.value)}
                          placeholder="e.g., 8 GB, 16 GB"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="storage-takeover">Storage (GB)</Label>
                        <Input
                          id="storage-takeover"
                          value={takeoverData.storage}
                          onChange={(e) => handleTakeoverInputChange("storage", e.target.value)}
                          placeholder="e.g., 256 GB SSD, 1 TB HDD"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="display-takeover">Display</Label>
                        <Input
                          id="display-takeover"
                          value={takeoverData.display}
                          onChange={(e) => handleTakeoverInputChange("display", e.target.value)}
                          placeholder='e.g., 14" FHD, 24" Monitor'
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="serial-number-takeover">Serial Number</Label>
                        <Input
                          id="serial-number-takeover"
                          value={takeoverData.serialNumber}
                          onChange={(e) => {
                            const v = e.target.value
                            handleTakeoverInputChange("serialNumber", v)
                            setTakeoverEmployeeDevices([])
                            setTakeoverShowDeviceDropdown(false)
                            setTakeoverAssetStatus("")
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault()
                              const serial = takeoverData.serialNumber.trim()
                              if (serial.length >= 2) pickSerialTakeover(serial)
                            }
                          }}
                          onBlur={() => {
                            setTimeout(() => {
                              const serial = takeoverData.serialNumber.trim()
                              if (serial.length >= 2) pickSerialTakeover(serial)
                            }, 150)
                          }}
                          placeholder="Enter serial number"
                        />

                        {/* Device list muncul di bawah input serial number */}
                        {takeoverShowDeviceDropdown && takeoverEmployeeDevices.length > 0 && (
                          <div className="mt-2 rounded-md border bg-white shadow-sm">
                            <div className="px-3 py-2 text-xs font-semibold text-gray-600 border-b">
                              History Device {takeoverData.serialNumber} (klik untuk isi otomatis)
                            </div>

                            <div className="max-h-56 overflow-auto">
                              {takeoverEmployeeDevices.map((d, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  className={`w-full text-left px-3 py-2 hover:bg-gray-50 ${
                                    !d.processor && !d.ram && !d.storage && !d.display
                                      ? "border-l-4 border-yellow-500"
                                      : ""
                                  }`}
                                  onClick={() => {
                                    handleTakeoverInputChange("serialNumber", d.serial_number ?? "")
                                    handleTakeoverInputChange("itemName", d.device_name ?? "")
                                    handleTakeoverInputChange("processor", d.processor ?? "")
                                    handleTakeoverInputChange("ram", d.ram ?? "")
                                    handleTakeoverInputChange("storage", d.storage ?? "")
                                    handleTakeoverInputChange("display", d.display ?? "")
                                    handleTakeoverInputChange("department", d.department ?? "")
                                    handleTakeoverInputChange("section", d.section ?? "")
                                    setTakeoverAssetStatus(d.status ?? "")
                                    setTakeoverShowDeviceDropdown(false)
                                  }}
                                >
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <div className="text-sm font-semibold">{d.serial_number}</div>
                                      <div className="text-xs text-gray-600">
                                        {(d.device_name || "-")} • {(d.model || "-")} • {(d.comp || "-")}
                                      </div>
                                    </div>

                                    {(!d.processor && !d.ram && !d.storage && !d.display) && (
                                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                        Specs missing
                                      </span>
                                    )}
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold border-b pb-2">APPROVAL SECTION</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="notes-takeover">NOTE</Label>
                        <Textarea
                          id="notes-takeover"
                          value={takeoverData.notes}
                          onChange={(e) => handleTakeoverInputChange("notes", e.target.value)}
                          placeholder="Additional notes or remarks..."
                          rows={4}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="hr-signature">HR/GA Signature</Label>
                        <div className="border-2 border-dashed rounded-lg p-6 text-center h-full">
                          <p className="text-sm text-muted-foreground mb-2">HR/GA Department Signature</p>
                          <Button type="button" variant="outline" className="w-full">
                            Upload HR/GA Signature
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold border-b pb-2">LOCATION & TIMESTAMP</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="place-takeover">Place</Label>
                        <Select
                          value={takeoverData.place}
                          onValueChange={(value) => handleTakeoverInputChange("place", value)}
                        >
                          <SelectTrigger id="place-takeover">
                            <SelectValue placeholder="Select location" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="office-main">Main Office(CITA INDONESIA) - Legok</SelectItem>
                            <SelectItem value="office-branch">Side Office - Nganjuk</SelectItem>
                            <SelectItem value="warehouse-M">Warehouse Medan</SelectItem>
                            <SelectItem value="warehouse-P">Warehouse Palembang</SelectItem>
                            <SelectItem value="warehouse-B">Warehouse Bandung</SelectItem>
                            <SelectItem value="warehouse-S">Warehouse Sidoarjo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="datetime-takeover">Date & Time</Label>
                        <div className="flex gap-2">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !takeoverDate && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {takeoverDate ? format(takeoverDate, "PPP") : "Select date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar mode="single" selected={takeoverDate} onSelect={setTakeoverDate} initialFocus />
                            </PopoverContent>
                          </Popover>

                          <Input
                            type="time"
                            className="w-32"
                            value={takeoverTime}
                            onChange={(e) => setTakeoverTime(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold border-b pb-2">SIGNATURE SHEET</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4 border rounded-lg p-4">
                        <div className="text-center font-semibold bg-muted py-2 rounded-md">IT TEAM</div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="it-name-takeover">Name</Label>
                            <Input
                              id="it-name-takeover"
                              value={takeoverData.itName}
                              onChange={(e) => handleTakeoverInputChange("itName", e.target.value)}
                              placeholder="IT Team member name"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>Signature</Label>
                            <SignaturePad
                              value={takeoverData.itSignature}
                              onChange={(val) => handleTakeoverInputChange("itSignature", val)}
                              height={140}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4 border rounded-lg p-4">
                        <div className="text-center font-semibold bg-muted py-2 rounded-md">EMPLOYEE</div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="employee-name-takeover">Name</Label>
                            <Input
                              id="employee-name-takeover"
                              value={takeoverData.employeeName}
                              onChange={(e) => handleTakeoverInputChange("employeeName", e.target.value)}
                              placeholder="Employee name"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>Signature</Label>
                            <SignaturePad
                              value={takeoverData.employeeSignature}
                              onChange={(val) => handleTakeoverInputChange("employeeSignature", val)}
                              height={140}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-4 pt-6 border-t">
                    <Button type="button" variant="outline" onClick={() => handleSaveDraft("takeover")}>
                      Save as Draft
                    </Button>
                    <Button type="button" variant="outline" onClick={handlePrintForm}>
                      Print Form
                    </Button>
                    <Button type="submit" className="bg-red-600 hover:bg-red-700">
                      Submit Takeover Form
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}