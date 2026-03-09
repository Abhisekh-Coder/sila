import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  if (!code || !state) {
    return NextResponse.redirect(new URL("/workspace?error=notion_failed", req.url));
  }

  try {
    const { workspaceId } = JSON.parse(Buffer.from(state, "base64").toString());

    // Exchange code for access token
    const tokenRes = await fetch("https://api.notion.com/v1/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(`${process.env.NOTION_CLIENT_ID}:${process.env.NOTION_CLIENT_SECRET}`).toString("base64")}`,
      },
      body: JSON.stringify({
        grant_type: "authorization_code",
        code,
        redirect_uri: `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/integrations/notion/callback`,
      }),
    });

    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      return NextResponse.redirect(new URL("/workspace?error=notion_token_failed", req.url));
    }

    // Save integration
    await prisma.integration.upsert({
      where: {
        id: (await prisma.integration.findFirst({
          where: { workspaceId, type: "notion" },
        }))?.id || "new",
      },
      create: {
        name: "Notion",
        type: "notion",
        icon: "notion",
        config: JSON.stringify({
          access_token: tokenData.access_token,
          workspace_name: tokenData.workspace_name,
          bot_id: tokenData.bot_id,
        }),
        workspaceId,
        connected: true,
      },
      update: {
        config: JSON.stringify({
          access_token: tokenData.access_token,
          workspace_name: tokenData.workspace_name,
          bot_id: tokenData.bot_id,
        }),
        connected: true,
      },
    });

    return NextResponse.redirect(new URL("/workspace?connected=notion", req.url));
  } catch (error) {
    console.error("Notion OAuth error:", error);
    return NextResponse.redirect(new URL("/workspace?error=notion_failed", req.url));
  }
}
