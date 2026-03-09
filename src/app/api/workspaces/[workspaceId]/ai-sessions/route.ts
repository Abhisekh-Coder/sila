import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId } = await params;

  const sessions = await prisma.aISession.findMany({
    where: { workspaceId },
    include: {
      agent: { select: { id: true, name: true, avatar: true, color: true } },
      participants: {
        include: { user: { select: { id: true, name: true, avatar: true } } },
      },
      _count: { select: { messages: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(sessions);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { workspaceId } = await params;
  const { title, agentId } = await req.json();

  const aiSession = await prisma.aISession.create({
    data: {
      title: title || "New Conversation",
      agentId,
      workspaceId,
      participants: { create: { userId } },
    },
    include: {
      agent: { select: { id: true, name: true, avatar: true, color: true } },
      participants: {
        include: { user: { select: { id: true, name: true, avatar: true } } },
      },
    },
  });

  return NextResponse.json(aiSession);
}
