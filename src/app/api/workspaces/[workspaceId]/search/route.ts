import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId } = await params;
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json([]);
  }

  const channels = await prisma.channel.findMany({
    where: { workspaceId },
    select: { id: true },
  });

  const channelIds = channels.map((c) => c.id);

  const messages = await prisma.message.findMany({
    where: {
      channelId: { in: channelIds },
      content: { contains: query },
      deleted: false,
    },
    include: {
      user: { select: { id: true, name: true, avatar: true } },
      agent: { select: { id: true, name: true, avatar: true, color: true } },
      channel: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(messages);
}
