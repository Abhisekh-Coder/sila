import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ workspaceId: string; agentId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { agentId } = await params;
  const data = await req.json();

  const agent = await prisma.agent.update({
    where: { id: agentId },
    data: {
      name: data.name,
      description: data.description,
      role: data.role,
      systemPrompt: data.systemPrompt,
      color: data.color,
      active: data.active,
      autoScan: data.autoScan,
    },
  });

  return NextResponse.json(agent);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ workspaceId: string; agentId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { agentId } = await params;
  await prisma.agent.delete({ where: { id: agentId } });

  return NextResponse.json({ deleted: true });
}
