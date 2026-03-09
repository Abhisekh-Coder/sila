"use client";

import { useState, useEffect, useRef } from "react";
import { Plus, X, Send, ArrowLeft, Users } from "lucide-react";
import { format } from "date-fns";

interface AISession {
  id: string;
  title: string;
  status: string;
  agent: { id: string; name: string; color: string };
  participants: { user: { id: string; name: string; avatar?: string } }[];
  _count: { messages: number };
  updatedAt: string;
}

interface SessionMessage {
  id: string;
  content: string;
  role: string;
  userId?: string;
  createdAt: string;
}

interface AISessionsPageProps {
  workspaceId: string;
  agents: { id: string; name: string; color: string }[];
}

export default function AISessionsPage({ workspaceId, agents }: AISessionsPageProps) {
  const [sessions, setSessions] = useState<AISession[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [sessionMessages, setSessionMessages] = useState<SessionMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState("all");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchSessions();
  }, [workspaceId]);

  useEffect(() => {
    if (activeSession) {
      fetchSessionMessages(activeSession);
    }
  }, [activeSession]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sessionMessages.length]);

  const fetchSessions = async () => {
    const res = await fetch(`/api/workspaces/${workspaceId}/ai-sessions`);
    if (res.ok) setSessions(await res.json());
  };

  const fetchSessionMessages = async (sessionId: string) => {
    const res = await fetch(`/api/workspaces/${workspaceId}/ai-sessions/${sessionId}/messages`);
    if (res.ok) setSessionMessages(await res.json());
  };

  const createSession = async () => {
    if (!agents.length) return;
    const res = await fetch(`/api/workspaces/${workspaceId}/ai-sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "New Conversation", agentId: agents[0].id }),
    });
    if (res.ok) {
      const session = await res.json();
      await fetchSessions();
      setActiveSession(session.id);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeSession || sending) return;
    const content = input;
    setInput("");
    setSending(true);

    // Optimistically add user message
    setSessionMessages((prev) => [
      ...prev,
      { id: "temp-" + Date.now(), content, role: "user", createdAt: new Date().toISOString() },
    ]);

    const res = await fetch(
      `/api/workspaces/${workspaceId}/ai-sessions/${activeSession}/messages`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      }
    );

    if (res.ok) {
      const { assistantMessage } = await res.json();
      setSessionMessages((prev) => [
        ...prev.filter((m) => !m.id.startsWith("temp-")),
        { id: "user-" + Date.now(), content, role: "user", createdAt: new Date().toISOString() },
        assistantMessage,
      ]);
      fetchSessions(); // update title
    }
    setSending(false);
  };

  // Session detail view
  if (activeSession) {
    const session = sessions.find((s) => s.id === activeSession);
    return (
      <div className="flex-1 flex flex-col h-screen">
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-3">
          <button onClick={() => setActiveSession(null)} className="p-1 hover:bg-gray-100 rounded">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div className="flex-1">
            <h2 className="font-semibold text-sm">{session?.title || "Conversation"}</h2>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>{session?.agent.name}</span>
              {session?.participants && (
                <>
                  <span>&middot;</span>
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {session.participants.length} participants
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              session?.status === "completed" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
            }`}>
              {session?.status === "completed" ? "Completed" : "In Progress"}
            </span>
            <button className="text-xs text-blue-600 hover:underline">Invite</button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {sessionMessages.map((msg) => (
            <div key={msg.id} className={`mb-4 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                <p className={`text-[10px] mt-1 ${msg.role === "user" ? "text-blue-200" : "text-gray-400"}`}>
                  {format(new Date(msg.createdAt), "h:mm a")}
                </p>
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start mb-4">
              <div className="bg-gray-100 rounded-2xl px-4 py-3">
                <div className="flex gap-1 agent-typing">
                  <div className="w-2 h-2 rounded-full bg-gray-400" />
                  <div className="w-2 h-2 rounded-full bg-gray-400" />
                  <div className="w-2 h-2 rounded-full bg-gray-400" />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 pb-4">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), sendMessage())}
              placeholder={`Ask ${session?.agent.name || "AI"} anything...`}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
              disabled={sending}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || sending}
              className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Sessions list view
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto py-8 px-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold">Collaborative AI Sessions</h1>
          <div className="flex items-center gap-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5"
            >
              <option value="all">All Tasks</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <button
              onClick={createSession}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              New Session
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* New conversation card */}
          <button
            onClick={createSession}
            className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center gap-2 hover:border-blue-400 hover:bg-blue-50 transition-colors min-h-[160px]"
          >
            <Plus className="w-8 h-8 text-gray-400" />
            <span className="text-sm font-medium text-gray-600">New Conversation</span>
          </button>

          {sessions
            .filter((s) => filter === "all" || s.status === filter)
            .map((session) => (
              <button
                key={session.id}
                onClick={() => setActiveSession(session.id)}
                className="border border-gray-200 rounded-xl p-4 text-left hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: session.agent.color }}
                  >
                    {session.agent.name.charAt(0)}
                  </div>
                  <span className="text-xs text-gray-500">{session.agent.name}</span>
                </div>
                <p className="text-sm font-medium mb-2 line-clamp-2">{session.title}</p>
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    session.status === "completed" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                  }`}>
                    {session.status === "completed" ? "Completed" : "In Progress"}
                  </span>
                  <div className="flex -space-x-1">
                    {session.participants.slice(0, 3).map((p, i) => (
                      <div key={i} className="w-5 h-5 rounded-full bg-gray-300 border border-white text-[8px] flex items-center justify-center">
                        {p.user.name.charAt(0)}
                      </div>
                    ))}
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 mt-2">
                  {format(new Date(session.updatedAt), "MMM d, h:mm a")}
                </p>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
