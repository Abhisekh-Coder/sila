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

  const agents = await prisma.agent.findMany({
    where: { workspaceId },
    include: {
      integrations: { include: { integration: true } },
      channels: { include: { channel: { select: { id: true, name: true } } } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(agents);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId } = await params;
  const { name, description, role, systemPrompt, color, autoScan, channelIds } = await req.json();

  const agent = await prisma.agent.create({
    data: {
      name,
      description,
      role,
      systemPrompt,
      color: color || "#3B82F6",
      autoScan: autoScan || false,
      workspaceId,
    },
  });

  if (channelIds?.length) {
    for (const channelId of channelIds) {
      await prisma.agentChannel.create({
        data: { agentId: agent.id, channelId },
      });
    }
  }

  return NextResponse.json(agent);
}
