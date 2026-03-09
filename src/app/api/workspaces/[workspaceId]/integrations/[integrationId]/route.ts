import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ workspaceId: string; integrationId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { integrationId } = await params;
  const data = await req.json();

  const integration = await prisma.integration.update({
    where: { id: integrationId },
    data: {
      connected: data.connected,
      config: data.connected === false ? null : undefined,
    },
  });

  return NextResponse.json(integration);
}
