import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  if (!code || !state) {
    return NextResponse.redirect(new URL("/workspace?error=gmail_failed", req.url));
  }

  try {
    const { workspaceId } = JSON.parse(Buffer.from(state, "base64").toString());

    const redirectUri = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/integrations/gmail/callback`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      return NextResponse.redirect(new URL("/workspace?error=gmail_token_failed", req.url));
    }

    // Get user email
    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const userData = await userRes.json();

    const existing = await prisma.integration.findFirst({
      where: { workspaceId, type: "gmail" },
    });

    const configData = JSON.stringify({
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      email: userData.email,
      expires_at: Date.now() + tokenData.expires_in * 1000,
    });

    if (existing) {
      await prisma.integration.update({
        where: { id: existing.id },
        data: { config: configData, connected: true },
      });
    } else {
      await prisma.integration.create({
        data: {
          name: "Gmail",
          type: "gmail",
          icon: "gmail",
          config: configData,
          workspaceId,
          connected: true,
        },
      });
    }

    return NextResponse.redirect(new URL("/workspace?connected=gmail", req.url));
  } catch (error) {
    console.error("Gmail OAuth error:", error);
    return NextResponse.redirect(new URL("/workspace?error=gmail_failed", req.url));
  }
}
