import { auth } from "@/lib/backend/auth";
import { NextRequest, NextResponse } from "next/server";

export async function requireAuth(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized - Please log in" },
      { status: 401 }
    );
  }

  return session;
}

export async function requireRole(
  req: NextRequest,
  allowedRoles: string[]
) {
  const session = await requireAuth(req);

  if (session instanceof NextResponse) {
    return session;
  }

  const userRole = session.user.role;

  if (!userRole || !allowedRoles.includes(userRole)) {
    return NextResponse.json(
      { error: "Forbidden - Insufficient permissions" },
      { status: 403 }
    );
  }

  return session;
}
