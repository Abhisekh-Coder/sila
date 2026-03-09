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

  if (!workspaceId) {
    return NextResponse.json({ error: "Missing workspaceId" }, { status: 400 });
  }

  const integration = await prisma.integration.findFirst({
    where: { workspaceId, type: "github", connected: true },
  });

  if (!integration?.config) {
    return NextResponse.json({ error: "GitHub not connected" }, { status: 400 });
  }

  const config = JSON.parse(integration.config);

  try {
    const res = await fetch("https://api.github.com/user/repos?sort=updated&per_page=20", {
      headers: {
        Authorization: `Bearer ${config.access_token}`,
        Accept: "application/vnd.github+json",
      },
    });

    const repos = await res.json();

    const results = (Array.isArray(repos) ? repos : []).map((repo: any) => ({
      id: repo.id,
      name: repo.full_name,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      updatedAt: repo.updated_at,
      isPrivate: repo.private,
    }));

    return NextResponse.json(results);
  } catch (error) {
    console.error("GitHub API error:", error);
    return NextResponse.json({ error: "GitHub API error" }, { status: 500 });
  }
}
