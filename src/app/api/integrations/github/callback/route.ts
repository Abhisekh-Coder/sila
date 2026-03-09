import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  if (!code || !state) {
    return NextResponse.redirect(new URL("/workspace?error=github_failed", req.url));
  }

  try {
    const { workspaceId } = JSON.parse(Buffer.from(state, "base64").toString());

    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });

    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      return NextResponse.redirect(new URL("/workspace?error=github_token_failed", req.url));
    }

    // Get GitHub user info
    const userRes = await fetch("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const userData = await userRes.json();

    const existing = await prisma.integration.findFirst({
      where: { workspaceId, type: "github" },
    });

    if (existing) {
      await prisma.integration.update({
        where: { id: existing.id },
        data: {
          config: JSON.stringify({
            access_token: tokenData.access_token,
            username: userData.login,
            avatar_url: userData.avatar_url,
          }),
          connected: true,
        },
      });
    } else {
      await prisma.integration.create({
        data: {
          name: "GitHub",
          type: "github",
          icon: "github",
          config: JSON.stringify({
            access_token: tokenData.access_token,
            username: userData.login,
            avatar_url: userData.avatar_url,
          }),
          workspaceId,
          connected: true,
        },
      });
    }

    return NextResponse.redirect(new URL("/workspace?connected=github", req.url));
  } catch (error) {
    console.error("GitHub OAuth error:", error);
    return NextResponse.redirect(new URL("/workspace?error=github_failed", req.url));
  }
}
