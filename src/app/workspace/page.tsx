"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/sidebar";
import MessageList from "@/components/message-list";
import MessageInput from "@/components/message-input";
import ThreadPanel from "@/components/thread-panel";
import HomeFeed from "@/components/home-feed";
import AgentsPage from "@/components/agents-page";
import AISessionsPage from "@/components/ai-sessions-page";
import SearchPage from "@/components/search-page";
import MembersPage from "@/components/members-page";
import IntegrationsPage from "@/components/integrations-page";
import { Hash, Lock, Users, Bot, ChevronDown, Phone, Video, Search, Settings } from "lucide-react";

interface Workspace {
  id: string;
  name: string;
  slug: string;
}

interface Channel {
  id: string;
  name: string;
  type: string;
  description?: string;
  parentId?: string;
  subChannels?: Channel[];
}

interface Message {
  id: string;
  content: string;
  type: string;
  userId?: string;
  agentId?: string;
  channelId: string;
  threadId?: string;
  createdAt: string;
  user?: { id: string; name: string; avatar?: string };
  agent?: { id: string; name: string; avatar?: string; color: string };
  reactions?: { emoji: string; count: number; reacted: boolean }[];
  replyCount?: number;
  metadata?: string;
}

export default function WorkspacePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [currentChannel, setCurrentChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentPage, setCurrentPage] = useState("home");
  const [activeThread, setActiveThread] = useState<string | null>(null);
  const [pollInterval, setPollInterval] = useState<NodeJS.Timeout | null>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Load workspace
  useEffect(() => {
    if (status === "authenticated") {
      loadWorkspace();
    }
  }, [status]);

  const loadWorkspace = async () => {
    const res = await fetch("/api/workspaces");
    if (res.ok) {
      const workspaces = await res.json();
      if (workspaces.length > 0) {
        const ws = workspaces[0];
        setWorkspace(ws);
        loadChannels(ws.id);
        loadAgents(ws.id);
      }
    }
  };

  const loadChannels = async (wsId: string) => {
    const res = await fetch(`/api/workspaces/${wsId}/channels`);
    if (res.ok) {
      setChannels(await res.json());
    }
  };

  const loadAgents = async (wsId: string) => {
    const res = await fetch(`/api/workspaces/${wsId}/agents`);
    if (res.ok) {
      setAgents(await res.json());
    }
  };

  const loadMessages = useCallback(async (channelId: string) => {
    const res = await fetch(`/api/channels/${channelId}/messages`);
    if (res.ok) {
      setMessages(await res.json());
    }
  }, []);

  // Poll for new messages
  useEffect(() => {
    if (pollInterval) clearInterval(pollInterval);
    if (currentChannel) {
      const interval = setInterval(() => {
        loadMessages(currentChannel.id);
      }, 3000);
      setPollInterval(interval);
      return () => clearInterval(interval);
    }
  }, [currentChannel, loadMessages]);

  const handleChannelSelect = (channel: Channel) => {
    setCurrentChannel(channel);
    setCurrentPage("channel");
    setActiveThread(null);
    loadMessages(channel.id);
  };

  const handleSendMessage = async (content: string) => {
    if (!currentChannel) return;
    const res = await fetch(`/api/channels/${currentChannel.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    if (res.ok) {
      const msg = await res.json();
      setMessages((prev) => [...prev, msg]);

      // Poll for agent response
      setTimeout(() => loadMessages(currentChannel.id), 2000);
      setTimeout(() => loadMessages(currentChannel.id), 5000);
    }
  };

  const handleReaction = async (messageId: string, emoji: string) => {
    if (!currentChannel) return;
    await fetch(`/api/channels/${currentChannel.id}/messages/${messageId}/reactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emoji }),
    });
    loadMessages(currentChannel.id);
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    if (page !== "channel") {
      setCurrentChannel(null);
      setActiveThread(null);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 animate-pulse" />
          <span className="text-gray-500">Loading Sila...</span>
        </div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">S</span>
          </div>
          <p className="text-gray-500 mb-4">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  const userId = (session?.user as { id: string })?.id;

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        workspace={workspace}
        channels={channels}
        onChannelSelect={handleChannelSelect}
        onNavigate={handleNavigate}
        currentPage={currentPage}
        currentChannelId={currentChannel?.id}
      />

      {/* Main Content */}
      <div className="flex-1 flex">
        <div className="flex-1 flex flex-col">
          {currentPage === "home" && (
            <HomeFeed
              userName={session?.user?.name || "User"}
              workspaceName={workspace.name}
            />
          )}

          {currentPage === "agents" && (
            <AgentsPage workspaceId={workspace.id} workspaceName={workspace.name} />
          )}

          {currentPage === "sessions" && (
            <AISessionsPage workspaceId={workspace.id} agents={agents} />
          )}

          {currentPage === "search" && (
            <SearchPage
              workspaceId={workspace.id}
              onNavigateToChannel={(channelId) => {
                const ch = channels.find((c) => c.id === channelId);
                if (ch) handleChannelSelect(ch);
              }}
            />
          )}

          {currentPage === "members" && (
            <MembersPage workspaceId={workspace.id} />
          )}

          {currentPage === "integrations" && (
            <IntegrationsPage workspaceId={workspace.id} />
          )}

          {currentPage === "channel" && currentChannel && (
            <>
              {/* Channel Header */}
              <div className="px-4 py-2.5 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {currentChannel.type === "private" ? (
                    <Lock className="w-4 h-4 text-gray-500" />
                  ) : currentChannel.type === "dm" ? (
                    <Users className="w-4 h-4 text-gray-500" />
                  ) : (
                    <Hash className="w-4 h-4 text-gray-500" />
                  )}
                  <h2 className="font-semibold text-sm">{currentChannel.name}</h2>
                  {currentChannel.description && (
                    <>
                      <span className="text-gray-300">|</span>
                      <span className="text-xs text-gray-500 truncate max-w-xs">
                        {currentChannel.description}
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button className="p-1.5 hover:bg-gray-100 rounded-md">
                    <Phone className="w-4 h-4 text-gray-500" />
                  </button>
                  <button className="p-1.5 hover:bg-gray-100 rounded-md">
                    <Video className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={() => handleNavigate("search")}
                    className="p-1.5 hover:bg-gray-100 rounded-md"
                  >
                    <Search className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <MessageList
                messages={messages}
                onThreadClick={(id) => setActiveThread(id)}
                onReaction={handleReaction}
                currentUserId={userId}
              />

              {/* Input */}
              <MessageInput
                channelName={currentChannel.name}
                onSend={handleSendMessage}
              />
            </>
          )}

          {currentPage === "new-channel" && workspace && (
            <NewChannelForm
              workspaceId={workspace.id}
              onCreated={(channel) => {
                loadChannels(workspace.id);
                handleChannelSelect(channel);
              }}
              onCancel={() => handleNavigate("home")}
            />
          )}
        </div>

        {/* Thread Panel */}
        {activeThread && currentChannel && (
          <ThreadPanel
            channelId={currentChannel.id}
            threadId={activeThread}
            onClose={() => setActiveThread(null)}
          />
        )}
      </div>
    </div>
  );
}

function NewChannelForm({
  workspaceId,
  onCreated,
  onCancel,
}: {
  workspaceId: string;
  onCreated: (channel: any) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("public");
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/workspaces/${workspaceId}/channels`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, type }),
    });
    if (res.ok) {
      const channel = await res.json();
      onCreated(channel);
    }
    setLoading(false);
  };

  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="w-full max-w-md p-6">
        <h2 className="text-xl font-semibold mb-6">Create a channel</h2>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Channel name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., engineering"
              required
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Description (optional)</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this channel about?"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Visibility</label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" value="public" checked={type === "public"} onChange={(e) => setType(e.target.value)} />
                <Hash className="w-4 h-4 text-gray-500" />
                <span className="text-sm">Public</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" value="private" checked={type === "private"} onChange={(e) => setType(e.target.value)} />
                <Lock className="w-4 h-4 text-gray-500" />
                <span className="text-sm">Private</span>
              </label>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onCancel} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">
              Cancel
            </button>
            <button type="submit" disabled={!name.trim() || loading} className="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-xl disabled:opacity-50">
              {loading ? "Creating..." : "Create Channel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
