"use client"

import { useEffect, useState, useMemo } from "react"
import {
  Bell,
  ChevronDown,
  Cloud,
  Grid,
  Home,
  Layers,
  PanelLeft,
  Search,
  Settings,
  Users,
  Bookmark,
  MessageSquare,
  FilterX,
  ArrowUpDown,
  ChevronUp,
} from "lucide-react"
import { usePathname } from "next/navigation" 
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

/* ================= TYPES ================= */

type Asset = {
  id: number
  photo: string | null
  asset_category: string
  serial_number: string
  name: string
  department: string | null
  section: string | null
  model: string | null
  device_name: string | null
  status: string | null
  comp: string | null
}

type SortField = keyof Asset | null
type SortDirection = 'asc' | 'desc' | null

/* ================= SIDEBAR ITEM TYPE ================= */

type SidebarItem = {
  title: string
  icon: React.ReactNode
  href: string
}

/* ================= SIDEBAR DATA ================= */
const sidebarItems: SidebarItem[] = [
  { title: "DASHBOARD", icon: <Home className="h-4 w-4" />, href: "/" },
  { title: "HANDOVER / TAKEOVER FORM", icon: <Layers className="h-4 w-4" />, href: "/form-historical" }
]

/* ================= COMPANY OPTIONS ================= */

const COMPANY_OPTIONS = [
  { value: "all", label: "All Company" },
  { value: "OVN", label: "OVN" },
  { value: "SCB", label: "SCB" },
  { value: "GFN", label: "GFN" },
]

/* ================= STATUS STYLE FUNCTION ================= */

const getStatusStyle = (status?: string | null) => {
  if (!status) return "bg-gray-100 text-gray-700 border-gray-200"
  
  const s = status.toLowerCase().trim()

  if (s.includes("broken") || s.includes("lost")) {
    return "bg-rose-100 text-rose-800 border-rose-200"
  }

  if (s.includes("active")) {
    return "bg-stone-100 text-stone-700 border-stone-200"
  }

  if (s.includes("on hold")) {
    return "bg-yellow-100 text-yellow-800 border-yellow-200"
  }

  if (s.includes("idle") || s.includes("ready")) {
    return "bg-sky-100 text-sky-800 border-sky-200"
  }

  if (s.includes("for customer")) {
    return "bg-emerald-100 text-emerald-800 border-emerald-200"
  }

  return "bg-gray-100 text-gray-700 border-gray-200"
}

/* ================= FORMAT TEXT DISPLAY ================= */

  const formatTextDisplay = (text: string | null): string => {
    if (!text) return "-"
    return text.toUpperCase()
  }
  const norm = (v: any) =>
    (v ?? "")
      .toString()
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase()

  const canonicalStatus = (raw: any) => {
    const s = norm(raw)
    if (!s) return "UNKNOWN"

    if (s === "active") return "ACTIVE"
    if (s === "on hold" || s === "onhold") return "ON HOLD"
    if (s.includes("broken") || s.includes("lost")) return "BROKEN/LOST"
    if (s.includes("idle") || s.includes("ready")) return "IDLE/READY TO DEPLOY"
    if (s.includes("customer")) return "FOR CUSTOMER"

    return "UNKNOWN"
  }

/* ================= COMPONENT ================= */

export function DesignaliCreative({
  onFileClick,
}: {
  onFileClick?: (id: string, name: string, status: string) => void
}) {
    const norm = (v: any) =>
    (v ?? "")
      .toString()
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase()

  const canonicalStatus = (raw: any) => {
    const s = norm(raw)
    if (!s) return "UNKNOWN"

    // ACTIVE group
    if (s === "active") return "ACTIVE"

    // ON HOLD group
    if (s === "on hold" || s === "onhold") return "ON HOLD"

    // BROKEN/LOST group
    if (s.includes("broken") || s.includes("lost")) return "BROKEN/LOST"

    // IDLE/READY group
    if (s.includes("idle") || s.includes("ready")) return "IDLE/READY TO DEPLOY"

    // FOR CUSTOMER group
    if (s.includes("customer")) return "FOR CUSTOMER"

    return "UNKNOWN"
  }
  const pathname = usePathname()
  const [selectedCompany, setSelectedCompany] = useState("all")
  const [selectedDepartment, setSelectedDepartment] = useState("all")
  const [selectedSection, setSelectedSection] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortField, setSortField] = useState<SortField>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>(null)
  const [assets, setAssets] = useState<Asset[]>([])
  const [filteredAssets, setFilteredAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  /* ================= FETCH DATA ================= */

  const fetchAssets = async (company: string) => {
    setLoading(true)
    try {
      const url = company === "all" ? "/api/assets" : `/api/assets?comp=${company}`
      const res = await fetch(url)
      const data = await res.json()
      setAssets(data)
      
      // Reset filters when company changes
      setSelectedDepartment("all")
      setSelectedSection("all")
      setSelectedStatus("all")
      setSelectedCategory("all")
      setSearchQuery("")
      setSortField(null)
      setSortDirection(null)
      
      applyFilters(data, company, "all", "all", "all", "all", "", null, null)
    } catch (error) {
      console.error("Error fetching assets:", error)
    } finally {
      setLoading(false)
    }
  }

  /* ================= EXTRACT FILTER OPTIONS ================= */

  const departmentOptions = useMemo(() => {
    const depts = Array.from(new Set(assets.map((a: Asset) => a.department).filter(Boolean))) as string[]
    return ["all", ...depts]
  }, [assets])

  const sectionOptions = useMemo(() => {
    const sections = Array.from(new Set(assets.map((a: Asset) => a.section).filter(Boolean))) as string[]
    return ["all", ...sections]
  }, [assets])

  const statusOptions = useMemo(() => {
    const statuses = Array.from(
      new Set(assets.map((a) => canonicalStatus(a.status)))
    )
    return ["all", ...statuses]
  }, [assets])

  const categoryOptions = useMemo(() => {
    const categories = Array.from(new Set(assets.map((a: Asset) => a.asset_category).filter(Boolean))) as string[]
    return ["all", ...categories]
  }, [assets])

  /* ================= APPLY FILTERS & SORTING ================= */

  const applyFilters = (
    assetsData: Asset[],
    company: string,
    department: string,
    section: string,
    status: string,
    category: string,
    query: string,
    sortField: SortField,
    sortDirection: SortDirection
  ) => {
    let filtered = [...assetsData]

    // Filter by company
    if (company !== "all") {
      filtered = filtered.filter(asset => asset.comp === company)
    }

    // Filter by department
    if (department !== "all") {
      filtered = filtered.filter(asset => asset.department === department)
    }

    // Filter by section
    if (section !== "all") {
      filtered = filtered.filter(asset => asset.section === section)
    }

    // Filter by status
    if (status !== "all") {
      filtered = filtered.filter((asset) => canonicalStatus(asset.status) === status)
    }

    // Filter by category
    if (category !== "all") {
      filtered = filtered.filter(asset => asset.asset_category === category)
    }

    // Search filter
    if (query.trim() !== "") {
      const searchLower = query.toLowerCase().trim()
      filtered = filtered.filter(asset =>
        asset.name.toLowerCase().includes(searchLower) ||
        asset.serial_number.toLowerCase().includes(searchLower) ||
        (asset.asset_category && asset.asset_category.toLowerCase().includes(searchLower)) ||
        (asset.model && asset.model.toLowerCase().includes(searchLower)) ||
        (asset.device_name && asset.device_name.toLowerCase().includes(searchLower)) ||
        (asset.department && asset.department.toLowerCase().includes(searchLower)) ||
        (asset.section && asset.section.toLowerCase().includes(searchLower)) ||
        (asset.status && asset.status.toLowerCase().includes(searchLower))
      )
    }

    // Apply sorting
    if (sortField && sortDirection) {
      filtered.sort((a, b) => {
        const aValue = a[sortField]
        const bValue = b[sortField]
        
        // Handle null values
        if (aValue === null || aValue === undefined) return sortDirection === 'asc' ? -1 : 1
        if (bValue === null || bValue === undefined) return sortDirection === 'asc' ? 1 : -1
        
        // String comparison
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortDirection === 'asc' 
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue)
        }
        
        // Fallback for other types
        return sortDirection === 'asc'
          ? String(aValue).localeCompare(String(bValue))
          : String(bValue).localeCompare(String(aValue))
      })
    }

    setFilteredAssets(filtered)
  }

  /* ================= HANDLE SORT ================= */

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle direction: null -> asc -> desc -> null
      if (sortDirection === null) {
        setSortDirection('asc')
      } else if (sortDirection === 'asc') {
        setSortDirection('desc')
      } else {
        setSortField(null)
        setSortDirection(null)
      }
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  /* ================= RESET FILTERS ================= */

  const resetFilters = () => {
    setSelectedDepartment("all")
    setSelectedSection("all")
    setSelectedStatus("all")
    setSelectedCategory("all")
    setSearchQuery("")
    setSortField(null)
    setSortDirection(null)
    applyFilters(assets, selectedCompany, "all", "all", "all", "all", "", null, null)
  }

  /* ================= HANDLE FILE CLICK ================= */

  const handleFileClick = (assetId: string, assetName: string, assetStatus: string) => {
    if (onFileClick) {
      onFileClick(assetId, assetName, assetStatus)
    }
  }

  /* ================= EFFECTS ================= */

  useEffect(() => {
    fetchAssets(selectedCompany)
  }, [selectedCompany])

  useEffect(() => {
    applyFilters(
      assets,
      selectedCompany,
      selectedDepartment,
      selectedSection,
      selectedStatus,
      selectedCategory,
      searchQuery,
      sortField,
      sortDirection
    )
  }, [
    assets, 
    selectedCompany, 
    selectedDepartment, 
    selectedSection, 
    selectedStatus, 
    selectedCategory, 
    searchQuery, 
    sortField, 
    sortDirection
  ])

  /* ================= RENDER ================= */

  return (
    <div className="min-h-screen bg-background">
      {/* SIDEBAR */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 border-r bg-background hidden md:block transition-transform",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-4 flex items-center gap-3">
          <img
            src="/apple-icon.png"
            alt="CITA Logo"
            className="h-10 w-10 rounded-2xl object-cover"
          />
          <div>
            <h2 className="font-semibold">CITA Asset</h2>
            <p className="text-xs text-muted-foreground">under maintenance</p>
          </div>
        </div>

        {/* SIDEBAR MENU */}
        <ScrollArea className="px-3">
        {sidebarItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <div key={item.title} className="mb-1">
              <Link
                href={item.href}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-muted text-foreground" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.icon}
                <span>{item.title}</span>
              </Link>
            </div>
          )
        })}
      </ScrollArea>

        <div className="border-t p-3">
          <button className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <Settings className="h-4 w-4" />
            Settings
          </button>

          <div className="mt-2 flex items-center justify-between rounded-2xl px-3 py-2 hover:bg-muted transition-colors">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src="/placeholder.svg" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <span className="text-sm">John Doe</span>
            </div>
            <Badge variant="outline">Pro</Badge>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className={cn("transition-all", sidebarOpen ? "md:pl-64" : "md:pl-0")}>
        {/* HEADER */}
        <header className="sticky top-0 z-20 h-16 border-b bg-background/95 backdrop-blur flex items-center px-4 gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden"
          >
            <PanelLeft className="h-5 w-5" />
          </Button>

          <h1 className="text-xl font-semibold">ALL ASSET</h1>

          {/* Company Selector */}
          <div className="ml-4">
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select company" />
              </SelectTrigger>
              <SelectContent>
                {COMPANY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Search Bar */}
          <div className="ml-4 relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              className="pl-9 rounded-2xl" 
              placeholder="Search by name, serial, category, model, device, department, section, or status..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="icon"><Cloud className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon"><MessageSquare className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 size-4 rounded-full bg-destructive text-xs text-white flex items-center justify-center">
                3
              </span>
            </Button>
            <Avatar className="h-8 w-8">
              <AvatarImage src="/placeholder.svg" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* FILTER BAR */}
        <div className="sticky top-16 z-10 bg-background/95 backdrop-blur border-b px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">FILTERS:</span>
            </div>
            
            <div className="flex-1 flex flex-wrap gap-3">
              {/* Category Asset Filter */}
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Category Asset">
                    {selectedCategory === "all" ? "ALL CATEGORY" : selectedCategory?.toUpperCase()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category === "all" ? "ALL CATEGORY" : category?.toUpperCase() || "NOT SPECIFIED"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {/* Department Filter */}
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Department">
                    {selectedDepartment === "all" ? "ALL DEPARTMENT" : selectedDepartment?.toUpperCase()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {departmentOptions.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept === "all" ? "ALL DEPARTMENT" : dept?.toUpperCase() || "NOT SPECIFIED"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Section Filter */}
              <Select value={selectedSection} onValueChange={setSelectedSection}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Section">
                    {selectedSection === "all" ? "ALL SECTION" : selectedSection?.toUpperCase()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {sectionOptions.map((sec) => (
                    <SelectItem key={sec} value={sec}>
                      {sec === "all" ? "ALL SECTION" : sec?.toUpperCase() || "NOT SPECIFIED"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Status Filter */}
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status">
                    {selectedStatus === "all" ? "ALL STATUS" : selectedStatus?.toUpperCase()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status === "all" ? "ALL STATUS" : status?.toUpperCase() || "NOT SPECIFIED"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Reset Filters Button */}
            {(selectedDepartment !== "all" || 
              selectedSection !== "all" || 
              selectedStatus !== "all" || 
              selectedCategory !== "all" || 
              searchQuery || 
              sortField) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="ml-auto"
              >
                <FilterX className="h-4 w-4 mr-2" />
                RESET ALL
              </Button>
            )}
          </div>
        </div>

        {/* CONTENT */}
        <main className="p-4 md:p-6">
          <div className="rounded-3xl border overflow-x-auto">
            {/* TABLE HEADER */}
            <div className="bg-muted/50 p-3 hidden md:grid md:grid-cols-12 text-xs font-semibold">
              {/* PHOTO - 1 kolom */}
              <div className="col-span-1 text-center">PHOTO</div>
              
              {/* CATEGORY ASSET - 1 kolom */}
              <div className="col-span-1 text-center">
                <button
                  className="flex items-center justify-center gap-1 w-full hover:text-foreground transition-colors"
                  onClick={() => handleSort('asset_category')}
                >
                  <span>CATEGORY ASSET</span>
                  {sortField === 'asset_category' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  )}
                </button>
              </div>
              
              {/* SERIAL NUMBER - 2 kolom */}
              <div className="col-span-2 text-center">
                <button
                  className="flex items-center justify-center gap-1 w-full hover:text-foreground transition-colors"
                  onClick={() => handleSort('serial_number')}
                >
                  <span>SERIAL NUMBER</span>
                  {sortField === 'serial_number' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  )}
                </button>
              </div>
              
              {/* NAME - 2 kolom */}
              <div className="col-span-2 text-center">
                <button
                  className="flex items-center justify-center gap-1 w-full hover:text-foreground transition-colors"
                  onClick={() => handleSort('name')}
                >
                  <span>NAME</span>
                  {sortField === 'name' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  )}
                </button>
              </div>
              
              {/* DEPT - 1 kolom */}
              <div className="col-span-1 text-center">
                <button
                  className="flex items-center justify-center gap-1 w-full hover:text-foreground transition-colors"
                  onClick={() => handleSort('department')}
                >
                  <span>DEPARTMENT</span>
                  {sortField === 'department' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  )}
                </button>
              </div>
              
              {/* SECTION - 1 kolom */}
              <div className="col-span-1 text-center">
                <button
                  className="flex items-center justify-center gap-1 w-full hover:text-foreground transition-colors"
                  onClick={() => handleSort('section')}
                >
                  <span>SECTION</span>
                  {sortField === 'section' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  )}
                </button>
              </div>
              
              {/* MODEL - 2 kolom */}
              <div className="col-span-2 text-center">
                <button
                  className="flex items-center justify-center gap-1 w-full hover:text-foreground transition-colors"
                  onClick={() => handleSort('model')}
                >
                  <span>MODEL</span>
                  {sortField === 'model' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  )}
                </button>
              </div>
              
              {/* DEVICE NAME - 1 kolom */}
              <div className="col-span-1 text-center">
                <button
                  className="flex items-center justify-center gap-1 w-full hover:text-foreground transition-colors"
                  onClick={() => handleSort('device_name')}
                >
                  <span>DEVICE NAME</span>
                  {sortField === 'device_name' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  )}
                </button>
              </div>
              
              {/* STATUS - 1 kolom */}
              <div className="col-span-1 text-center">
                <button
                  className="flex items-center justify-center gap-1 w-full hover:text-foreground transition-colors"
                  onClick={() => handleSort('status')}
                >
                  <span>STATUS</span>
                  {sortField === 'status' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  )}
                </button>
              </div>
            </div>

            {/* TABLE BODY */}
            {loading ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                LOADING...
              </div>
            ) : filteredAssets.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                NO ASSETS FOUND MATCHING THE SELECTED FILTERS.
              </div>
            ) : (
              filteredAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="grid grid-cols-12 items-center p-3 text-xs border-t hover:bg-muted/40 cursor-pointer transition-colors"
                  onClick={() => handleFileClick(
                    asset.id.toString(), 
                    asset.name, 
                    asset.status ?? ""
                  )}
                >
                  {/* PHOTO */}
                  <div className="col-span-1 flex justify-center">
                    <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                      {asset.photo ? (
                        <img
                          src={asset.photo}
                          className="h-full w-full object-cover"
                          alt={asset.name}
                        />
                      ) : (
                        <div className="text-gray-400 text-lg">📷</div>
                      )}
                    </div>
                  </div>
                  
                  {/* CATEGORY ASSET */}
                  <div className="col-span-1 text-center">
                    <span className="font-medium px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs">
                      {formatTextDisplay(asset.asset_category)}
                    </span>
                  </div>
                  
                  {/* SERIAL NUMBER */}
                  <div className="col-span-2 text-center font-mono text-sm">
                    {formatTextDisplay(asset.serial_number)}
                  </div>
                  
                  {/* NAME */}
                  <div className="col-span-2 text-center px-3">
                    <div className="font-semibold truncate" title={asset.name}>
                      {formatTextDisplay(asset.name)}
                    </div>
                  </div>
                  
                  {/* DEPARTMENT */}
                  <div className="col-span-1 text-center">
                    <span className="px-2 py-1 bg-gray-50 rounded-md">
                      {formatTextDisplay(asset.department)}
                    </span>
                  </div>
                  
                  {/* SECTION */}
                  <div className="col-span-1 text-center">
                    <span className="px-2 py-1 bg-gray-50 rounded-md">
                      {formatTextDisplay(asset.section)}
                    </span>
                  </div>
                  
                  {/* MODEL */}
                  <div className="col-span-2 text-center px-2">
                    <div className="truncate" title={asset.model || ""}>
                      {formatTextDisplay(asset.model)}
                    </div>
                  </div>
                  
                  {/* DEVICE NAME */}
                  <div className="col-span-1 text-center">
                    <span className="px-2 py-1 bg-white border rounded-md">
                      {formatTextDisplay(asset.device_name)}
                    </span>
                  </div>
                  
                  {/* STATUS */}
                  <div className="col-span-1 flex justify-center items-center">
                    {(() => {
                      const st = canonicalStatus(asset.status)

                      return (
                        <div
                          className={cn(
                            "px-3 py-1.5 rounded-full border text-xs font-semibold w-[120px] min-h-[40px] flex items-center justify-center text-center",
                            getStatusStyle(st)
                          )}
                        >
                          <div className="whitespace-pre-line leading-tight">
                            {st}
                          </div>
                        </div>
                      )
                    })()}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* SUMMARY FOOTER */}
          {filteredAssets.length > 0 && (
            <div className="mt-4 flex justify-between items-center text-sm text-muted-foreground">
              <div>
                Showing <span className="font-semibold">{filteredAssets.length}</span> of{" "}
                <span className="font-semibold">{assets.length}</span> assets
              </div>
              <div className="text-xs">
                Click any asset row to view details
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}