import { create } from "zustand";

interface Workspace {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

interface Channel {
  id: string;
  name: string;
  type: string;
  icon?: string;
  description?: string;
  parentId?: string;
  unreadCount?: number;
  subChannels?: Channel[];
}

interface Agent {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
  color: string;
  active: boolean;
  autoScan: boolean;
  integrations?: { name: string; type: string; icon?: string }[];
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

interface AppState {
  currentWorkspace: Workspace | null;
  currentChannel: Channel | null;
  channels: Channel[];
  agents: Agent[];
  messages: Message[];
  threadMessages: Message[];
  activeThread: string | null;
  showThread: boolean;
  sidePanel: "none" | "thread" | "search" | "agents" | "members";
  searchQuery: string;
  searchResults: Message[];

  setCurrentWorkspace: (workspace: Workspace | null) => void;
  setCurrentChannel: (channel: Channel | null) => void;
  setChannels: (channels: Channel[]) => void;
  setAgents: (agents: Agent[]) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setThreadMessages: (messages: Message[]) => void;
  addThreadMessage: (message: Message) => void;
  setActiveThread: (messageId: string | null) => void;
  setSidePanel: (panel: AppState["sidePanel"]) => void;
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: Message[]) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentWorkspace: null,
  currentChannel: null,
  channels: [],
  agents: [],
  messages: [],
  threadMessages: [],
  activeThread: null,
  showThread: false,
  sidePanel: "none",
  searchQuery: "",
  searchResults: [],

  setCurrentWorkspace: (workspace) => set({ currentWorkspace: workspace }),
  setCurrentChannel: (channel) => set({ currentChannel: channel }),
  setChannels: (channels) => set({ channels }),
  setAgents: (agents) => set({ agents }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setThreadMessages: (messages) => set({ threadMessages: messages }),
  addThreadMessage: (message) =>
    set((state) => ({ threadMessages: [...state.threadMessages, message] })),
  setActiveThread: (messageId) =>
    set({ activeThread: messageId, sidePanel: messageId ? "thread" : "none" }),
  setSidePanel: (panel) => set({ sidePanel: panel }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => set({ searchResults: results }),
}));
