import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ channelId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { channelId } = await params;
  const { searchParams } = new URL(req.url);
  const threadId = searchParams.get("threadId");
  const limit = parseInt(searchParams.get("limit") || "50");
  const before = searchParams.get("before");

  const where: Record<string, unknown> = {
    channelId,
    deleted: false,
  };

  if (threadId) {
    where.threadId = threadId;
  } else {
    where.threadId = null;
  }

  if (before) {
    where.createdAt = { lt: new Date(before) };
  }

  const messages = await prisma.message.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, avatar: true } },
      agent: { select: { id: true, name: true, avatar: true, color: true } },
      reactions: {
        select: { id: true, emoji: true, userId: true },
      },
      _count: { select: { replies: true } },
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });

  const userId = (session.user as { id: string }).id;

  const formatted = messages.map((msg) => {
    const reactionMap: Record<string, { count: number; reacted: boolean }> = {};
    for (const r of msg.reactions) {
      if (!reactionMap[r.emoji]) {
        reactionMap[r.emoji] = { count: 0, reacted: false };
      }
      reactionMap[r.emoji].count++;
      if (r.userId === userId) reactionMap[r.emoji].reacted = true;
    }

    return {
      ...msg,
      reactions: Object.entries(reactionMap).map(([emoji, data]) => ({
        emoji,
        ...data,
      })),
      replyCount: msg._count.replies,
    };
  });

  return NextResponse.json(formatted);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ channelId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { channelId } = await params;
  const { content, threadId, type } = await req.json();

  if (!content?.trim()) {
    return NextResponse.json({ error: "Content required" }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: {
      content,
      type: type || "text",
      userId,
      channelId,
      threadId: threadId || null,
    },
    include: {
      user: { select: { id: true, name: true, avatar: true } },
      agent: { select: { id: true, name: true, avatar: true, color: true } },
    },
  });

  // Check for @mentions of agents
  const mentionRegex = /@(\w[\w\s]*\w)/g;
  const mentions = content.match(mentionRegex);

  if (mentions) {
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      select: { workspaceId: true },
    });

    if (channel) {
      for (const mention of mentions) {
        const agentName = mention.slice(1).trim();
        const agent = await prisma.agent.findFirst({
          where: {
            workspaceId: channel.workspaceId,
            active: true,
            name: { contains: agentName },
          },
        });

        if (agent) {
          // Trigger agent response (async)
          triggerAgentResponse(agent.id, channelId, message.id, content, threadId);
        }
      }
    }
  }

  // Check for auto-scan agents
  const channel = await prisma.channel.findUnique({
    where: { id: channelId },
    include: {
      agents: {
        include: { agent: true },
        where: { agent: { active: true, autoScan: true } },
      },
    },
  });

  if (channel?.agents.length && !mentions?.length) {
    for (const ac of channel.agents) {
      triggerAgentResponse(ac.agent.id, channelId, message.id, content, threadId);
    }
  }

  return NextResponse.json({ ...message, reactions: [], replyCount: 0 });
}

async function triggerAgentResponse(
  agentId: string,
  channelId: string,
  messageId: string,
  userContent: string,
  threadId?: string
) {
  try {
    const agent = await prisma.agent.findUnique({ where: { id: agentId } });
    if (!agent) return;

    // Get recent context
    const recentMessages = await prisma.message.findMany({
      where: { channelId, threadId: threadId || null },
      include: {
        user: { select: { name: true } },
        agent: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const context = recentMessages
      .reverse()
      .map((m) => {
        const sender = m.user?.name || m.agent?.name || "Unknown";
        return `${sender}: ${m.content}`;
      })
      .join("\n");

    // Call Claude API
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      // If no API key, create a placeholder response
      await prisma.message.create({
        data: {
          content: `I'm ${agent.name}. I'd respond to "${userContent}" but no API key is configured. Add ANTHROPIC_API_KEY to .env to enable AI responses.`,
          type: "text",
          agentId: agent.id,
          channelId,
          threadId: threadId || messageId,
        },
      });
      return;
    }

    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey });

    const response = await client.messages.create({
      model: agent.model || "claude-sonnet-4-5-20250929",
      max_tokens: 1024,
      system: agent.systemPrompt || `You are ${agent.name}, a workspace AI agent. ${agent.role || ""}. Be concise and helpful.`,
      messages: [
        {
          role: "user",
          content: `Workspace conversation context:\n${context}\n\nRespond to the latest message naturally as ${agent.name}.`,
        },
      ],
    });

    const responseContent = response.content[0].type === "text" ? response.content[0].text : "";

    await prisma.message.create({
      data: {
        content: responseContent,
        type: "text",
        agentId: agent.id,
        channelId,
        threadId: threadId || messageId,
      },
    });
  } catch (error) {
    console.error("Agent response error:", error);
  }
}
