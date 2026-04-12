// lib/server/upgrade-seller-role.ts
import { auth } from "@/lib/backend/auth"
import { prisma } from "@/lib/backend/prisma"

/**
 * Upgrades a USER to SELLER role.
 * Only works for the authenticated user's own account.
 * Returns success status.
 */
export async function upgradeToSellerRole(headers: Headers): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await auth.api.getSession({ headers })
    if (!session?.user) return { success: false, error: "Unauthorized" }

    // Only allow USER → SELLER (idempotent & safe)
    if (session.user.role === "USER") {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { role: "SELLER" }  // ✅ Fixed: Added "data:" key
      })
    }
    
    // If already SELLER/ADMIN, no-op → still success
    return { success: true }
  } catch (err) {
    console.error("Role upgrade failed:", err)
    return { success: false, error: "Failed to upgrade role" }
  }
}
