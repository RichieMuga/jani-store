import { NextResponse } from "next/server"
import { upgradeToSellerRole } from "@/lib/backend/upgrade-to-seller-role"

export async function POST(request: Request) {
  const result = await upgradeToSellerRole(request.headers)
  if (result.success) {
    return NextResponse.json({ success: true, role: "SELLER" })
  }
  return NextResponse.json({ error: result.error }, { status: 400 })
}
