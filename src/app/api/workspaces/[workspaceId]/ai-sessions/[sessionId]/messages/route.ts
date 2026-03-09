import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ workspaceId: string; sessionId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { sessionId } = await params;

  const messages = await prisma.aISessionMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(messages);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ workspaceId: string; sessionId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { sessionId } = await params;
  const { content } = await req.json();

  // Save user message
  const userMsg = await prisma.aISessionMessage.create({
    data: { content, role: "user", sessionId, userId },
  });

  // Get session & agent info
  const aiSession = await prisma.aISession.findUnique({
    where: { id: sessionId },
    include: { agent: true },
  });

  if (!aiSession) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  // Get conversation history
  const history = await prisma.aISessionMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" },
  });

  const messages = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  // Call Claude
  let responseContent = `I'm ${aiSession.agent.name}. Configure ANTHROPIC_API_KEY in .env to enable AI responses.`;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (apiKey) {
    try {
      const { default: Anthropic } = await import("@anthropic-ai/sdk");
      const client = new Anthropic({ apiKey });

      const response = await client.messages.create({
        model: aiSession.agent.model || "claude-sonnet-4-5-20250929",
        max_tokens: 2048,
        system: aiSession.agent.systemPrompt || `You are ${aiSession.agent.name}. ${aiSession.agent.role || "Be helpful and concise."}`,
        messages: messages.filter((m) => m.role === "user" || m.role === "assistant"),
      });

      responseContent = response.content[0].type === "text" ? response.content[0].text : "";
    } catch (error) {
      console.error("AI response error:", error);
      responseContent = "Sorry, I encountered an error processing your request.";
    }
  }

  const assistantMsg = await prisma.aISessionMessage.create({
    data: {
      content: responseContent,
      role: "assistant",
      sessionId,
    },
  });

  // Update session title if first message
  if (history.length <= 1) {
    await prisma.aISession.update({
      where: { id: sessionId },
      data: { title: content.slice(0, 60) + (content.length > 60 ? "..." : "") },
    });
  }

  return NextResponse.json({ userMessage: userMsg, assistantMessage: assistantMsg });
}
