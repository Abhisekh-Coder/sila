import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, workspaceName } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, password: hashed },
    });

    if (workspaceName) {
      const slug = workspaceName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const workspace = await prisma.workspace.create({
        data: {
          name: workspaceName,
          slug: slug + "-" + user.id.slice(0, 6),
          members: { create: { userId: user.id, role: "admin" } },
        },
      });

      // Create default channels with members
      const defaultChannels = ["General", "Engineering", "Product Design", "GTM", "Customer Requests", "Finance"];
      for (const channelName of defaultChannels) {
        const channel = await prisma.channel.create({
          data: {
            name: channelName,
            workspaceId: workspace.id,
          },
        });
        await prisma.channelMember.create({
          data: { channelId: channel.id, userId: user.id },
        });
      }

      // Create sub-channel under Engineering
      const engChannel = await prisma.channel.findFirst({
        where: { workspaceId: workspace.id, name: "Engineering" },
      });
      if (engChannel) {
        const subChannel = await prisma.channel.create({
          data: {
            name: "Software Engineering",
            workspaceId: workspace.id,
            parentId: engChannel.id,
          },
        });
        await prisma.channelMember.create({
          data: { channelId: subChannel.id, userId: user.id },
        });
      }

      // Create default Sila AI agent + connect to all channels
      const silaAgent = await prisma.agent.create({
        data: {
          name: "Sila AI",
          description: "Your workspace AI assistant. Ask questions, get summaries, and automate tasks.",
          color: "#3B82F6",
          role: "General workspace assistant",
          systemPrompt: "You are Sila AI, a helpful workspace assistant for the team. You help with questions, summaries, task management, and general productivity. Be concise, friendly, and professional. When users mention you with @Sila AI, respond helpfully.",
          active: true,
          autoScan: false,
          workspaceId: workspace.id,
        },
      });

      // Create additional example agents
      await prisma.agent.create({
        data: {
          name: "Launch Ops AI",
          description: "Builds launch checklists, owners, and execution plans.",
          color: "#10B981",
          role: "Launch operations coordinator - creates checklists, tracks blockers, assigns owners, and manages launch readiness.",
          systemPrompt: "You are Launch Ops AI, a launch operations coordinator. Help the team create launch checklists, track blockers, assign task owners, and ensure launch readiness. Be organized and action-oriented.",
          active: true,
          autoScan: false,
          workspaceId: workspace.id,
        },
      });

      await prisma.agent.create({
        data: {
          name: "Claude Code",
          description: "Implement features, fix bugs, and ship code to GitHub while monitoring errors.",
          color: "#F59E0B",
          role: "Software engineering assistant - helps with code reviews, debugging, and implementation.",
          systemPrompt: "You are Claude Code, a software engineering assistant. Help the team with code reviews, debugging, implementation questions, and software architecture decisions. Be technical and precise.",
          active: true,
          autoScan: false,
          workspaceId: workspace.id,
        },
      });

      // Create some default integrations
      const integrationTypes = [
        { name: "GitHub", type: "github", icon: "github" },
        { name: "Gmail", type: "gmail", icon: "gmail" },
        { name: "Notion", type: "notion", icon: "notion" },
        { name: "Linear", type: "linear", icon: "linear" },
        { name: "Google Drive", type: "gdrive", icon: "gdrive" },
        { name: "Figma", type: "figma", icon: "figma" },
        { name: "Slack", type: "slack", icon: "slack" },
        { name: "Sentry", type: "sentry", icon: "sentry" },
        { name: "PostHog", type: "posthog", icon: "posthog" },
      ];

      for (const integ of integrationTypes) {
        await prisma.integration.create({
          data: {
            name: integ.name,
            type: integ.type,
            icon: integ.icon,
            workspaceId: workspace.id,
          },
        });
      }
    }

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
