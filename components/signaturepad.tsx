"use client"

import React, { useRef, useState } from "react"
import SignatureCanvas from "react-signature-canvas"

type Mode = "draw" | "upload"

type Props = {
  value?: string
  onChange: (val: string) => void
  height?: number
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function SignaturePad({ value = "", onChange, height = 140 }: Props) {
  const sigRef = useRef<any>(null)
  const [mode, setMode] = useState<Mode>("draw")
  const [fileKey, setFileKey] = useState(0)

  const btnBase = "px-3 py-2 rounded-md border text-sm hover:bg-gray-100 transition"
  const btnActive = "px-3 py-2 rounded-md border text-sm bg-black text-white hover:bg-black/90 transition"

  const isImage = value.startsWith("data:image")

  // ============ DRAW ============
  const saveDraw = () => {
    const sig = sigRef.current
    if (!sig || sig.isEmpty()) {
      onChange("")
      return
    }
    onChange(sig.toDataURL("image/png"))
  }

  const resetDraw = () => {
    sigRef.current?.clear?.()
    onChange("")
  }

  // ============ UPLOAD ============
  const handleUpload = async (file?: File | null) => {
    if (!file) return

    const okTypes = ["image/png", "image/jpeg"]
    if (!okTypes.includes(file.type)) {
      alert("File harus JPG / PNG")
      return
    }

    const maxBytes = 2 * 1024 * 1024
    if (file.size > maxBytes) {
      alert("Ukuran file max 2MB")
      return
    }

    const dataUrl = await fileToDataUrl(file)
    onChange(dataUrl)
  }

  const resetUpload = () => {
    onChange("")
    setFileKey((k) => k + 1)
  }

  // kalau user switch mode, biar tampilan rapi
  const switchToDraw = () => setMode("draw")
  const switchToUpload = () => setMode("upload")

  return (
    <div className="space-y-3">
      {/* MODE BUTTONS */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={mode === "draw" ? btnActive : btnBase}
          onClick={switchToDraw}
        >
          Draw Signature
        </button>

        <button
          type="button"
          className={mode === "upload" ? btnActive : btnBase}
          onClick={switchToUpload}
        >
          Upload JPG
        </button>

        <span className="ml-auto text-xs text-muted-foreground">
          {value ? "Saved ✓" : "Empty"}
        </span>
      </div>

      {/* ====== 1 AREA SAJA ====== */}
      {mode === "draw" ? (
        <>
          {/* CANVAS ONLY (NO PREVIEW) */}
          <div className="rounded-lg border bg-white overflow-hidden">
            <SignatureCanvas
              ref={sigRef}
              penColor="black"
              canvasProps={{
                className: "w-full",
                style: { height },
              }}
              onEnd={saveDraw}
            />
          </div>

          <div className="flex gap-2">
            <button type="button" className={btnBase} onClick={saveDraw}>
              Save
            </button>
            <button type="button" className={btnBase} onClick={resetDraw}>
              Reset Draw
            </button>
          </div>
        </>
      ) : (
        <>
          {/* UPLOAD + PREVIEW ONLY (NO CANVAS) */}
          <div className="flex items-center gap-2">
            <input
              key={fileKey}
              type="file"
              accept="image/png,image/jpeg"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
            <button type="button" className={btnBase} onClick={resetUpload}>
              Reset Upload
            </button>
          </div>

          <div className="rounded-lg border bg-white p-2 min-h-[120px] flex items-center justify-center">
            {isImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="Signature" className="max-h-40 w-auto" />
            ) : (
              <div className="text-sm text-muted-foreground">No file uploaded</div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
