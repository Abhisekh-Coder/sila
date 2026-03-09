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

  const channels = await prisma.channel.findMany({
    where: { workspaceId, parentId: null },
    include: {
      subChannels: true,
      agents: { include: { agent: true } },
      _count: { select: { messages: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(channels);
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
  const { name, type, description, parentId } = await req.json();

  const channel = await prisma.channel.create({
    data: {
      name,
      type: type || "public",
      description,
      parentId,
      workspaceId,
      members: { create: { userId } },
    },
  });

  return NextResponse.json(channel);
}
