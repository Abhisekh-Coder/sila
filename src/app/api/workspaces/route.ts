import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId },
    include: { workspace: true },
  });

  return NextResponse.json(memberships.map((m) => m.workspace));
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { name } = await req.json();

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const workspace = await prisma.workspace.create({
    data: {
      name,
      slug: slug + "-" + Date.now().toString(36),
      members: { create: { userId, role: "admin" } },
    },
  });

  // Create default channels
  for (const channelName of ["General", "Engineering", "Product Design", "GTM"]) {
    const channel = await prisma.channel.create({
      data: { name: channelName, workspaceId: workspace.id },
    });
    await prisma.channelMember.create({
      data: { channelId: channel.id, userId },
    });
  }

  // Create default agent
  await prisma.agent.create({
    data: {
      name: "Sila AI",
      description: "Your workspace AI assistant.",
      color: "#3B82F6",
      role: "General workspace assistant",
      systemPrompt: "You are Sila AI, a helpful workspace assistant. Be concise, friendly, and professional.",
      active: true,
      autoScan: true,
      workspaceId: workspace.id,
    },
  });

  return NextResponse.json(workspace);
}
