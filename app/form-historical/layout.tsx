import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Form Historical | CITA Asset Management",
  description: "Manage asset handover and takeover forms",
}

export default function FormHistoricalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}