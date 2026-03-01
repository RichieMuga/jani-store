import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/backend/prisma";
import { requireAuth } from "@/lib/backend/auth-middleware";
import { z } from "zod";

const updateMessageSchema = z.object({
  read: z.boolean().optional(),
  starred: z.boolean().optional(),
});

// PATCH /api/messages/[id] - mark read / toggle starred
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const body = await req.json();
    const validated = updateMessageSchema.parse(body);

    // Ensure the message belongs to this user
    const message = await prisma.message.findUnique({
      where: { id: params.id },
    });

    if (!message || message.userId !== session.user.id) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    const updated = await prisma.message.update({
      where: { id: params.id },
      data: validated,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.message },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Failed to update message" },
      { status: 500 },
    );
  }
}

// DELETE /api/messages/[id] - delete one message
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await requireAuth(req);
  if (session instanceof NextResponse) return session;

  try {
    const message = await prisma.message.findUnique({
      where: { id: params.id },
    });

    if (!message || message.userId !== session.user.id) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    await prisma.message.delete({ where: { id: params.id } });
    return NextResponse.json({ message: "Message deleted" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete message" },
      { status: 500 },
    );
  }
}
