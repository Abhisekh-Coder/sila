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
    where: { workspaceId, type: "gmail", connected: true },
  });

  if (!integration?.config) {
    return NextResponse.json({ error: "Gmail not connected" }, { status: 400 });
  }

  const config = JSON.parse(integration.config);

  // Check if token needs refresh
  let accessToken = config.access_token;
  if (config.expires_at && Date.now() > config.expires_at && config.refresh_token) {
    try {
      const refreshRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: process.env.GOOGLE_CLIENT_ID!,
          client_secret: process.env.GOOGLE_CLIENT_SECRET!,
          refresh_token: config.refresh_token,
          grant_type: "refresh_token",
        }),
      });
      const refreshData = await refreshRes.json();
      if (refreshData.access_token) {
        accessToken = refreshData.access_token;
        await prisma.integration.update({
          where: { id: integration.id },
          data: {
            config: JSON.stringify({
              ...config,
              access_token: accessToken,
              expires_at: Date.now() + refreshData.expires_in * 1000,
            }),
          },
        });
      }
    } catch {
      // Token refresh failed
    }
  }

  try {
    const listUrl = query
      ? `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(query)}&maxResults=10`
      : `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10`;

    const listRes = await fetch(listUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const listData = await listRes.json();

    if (!listData.messages) {
      return NextResponse.json([]);
    }

    // Fetch message details
    const messages = await Promise.all(
      listData.messages.slice(0, 10).map(async (msg: any) => {
        const msgRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        const msgData = await msgRes.json();

        const headers = msgData.payload?.headers || [];
        const getHeader = (name: string) => headers.find((h: any) => h.name === name)?.value || "";

        return {
          id: msgData.id,
          threadId: msgData.threadId,
          subject: getHeader("Subject"),
          from: getHeader("From"),
          date: getHeader("Date"),
          snippet: msgData.snippet,
        };
      })
    );

    return NextResponse.json(messages);
  } catch (error) {
    console.error("Gmail API error:", error);
    return NextResponse.json({ error: "Gmail API error" }, { status: 500 });
  }
}
