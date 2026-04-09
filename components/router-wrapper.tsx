"use client"

import { useState } from "react"
import { DesignaliCreative } from "@/components/creative"
import { FileDetailPage } from "@/components/file-detail-page"

type ActiveAsset = {
  fileId: string
  fileName: string
  status: string
} | null

export function RouterWrapper() {
  const [activeAsset, setActiveAsset] = useState<ActiveAsset>(null)

  const handleFileClick = (fileId: string, fileName: string, status: string) => {
    setActiveAsset({ fileId, fileName, status })
  }

  const handleClose = () => {
    setActiveAsset(null)
  }

  return (
    <div className="relative min-h-screen">
      {/* ================= DASHBOARD (SELALU ADA) ================= */}
      <DesignaliCreative onFileClick={handleFileClick} />

      {/* ================= MODAL DETAIL (OVERLAY) ================= */}
      {activeAsset && (
        <FileDetailPage
          fileId={activeAsset.fileId}
          onBack={handleClose}
          isPopup
        />
      )}
    </div>
  )
}
