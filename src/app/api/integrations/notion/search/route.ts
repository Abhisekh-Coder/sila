import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const workspaceId = searchParams.get("workspaceId");
  const query = searchParams.get("q") || "";

  if (!workspaceId) {
    return NextResponse.json({ error: "Missing workspaceId" }, { status: 400 });
  }

  const integration = await prisma.integration.findFirst({
    where: { workspaceId, type: "notion", connected: true },
  });

  if (!integration?.config) {
    return NextResponse.json({ error: "Notion not connected" }, { status: 400 });
  }

  const config = JSON.parse(integration.config);

  try {
    const res = await fetch("https://api.notion.com/v1/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.access_token}`,
        "Content-Type": "application/json",
        "Notion-Version": "2022-06-28",
      },
      body: JSON.stringify({
        query,
        page_size: 20,
      }),
    });

    const data = await res.json();

    const results = (data.results || []).map((item: any) => ({
      id: item.id,
      type: item.object,
      title: item.properties?.title?.title?.[0]?.plain_text
        || item.properties?.Name?.title?.[0]?.plain_text
        || item.title?.[0]?.plain_text
        || "Untitled",
      url: item.url,
      lastEdited: item.last_edited_time,
      icon: item.icon?.emoji || item.icon?.external?.url || null,
    }));

    return NextResponse.json(results);
  } catch (error) {
    console.error("Notion search error:", error);
    return NextResponse.json({ error: "Notion API error" }, { status: 500 });
  }
}
