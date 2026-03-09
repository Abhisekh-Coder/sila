"use client";

import { useState } from "react";
import {
  Hash,
  Lock,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  Search,
  Users,
  Bot,
  Plus,
  Settings,
  Bell,
  Calendar,
  Phone,
  Home,
  Plug,
} from "lucide-react";
import { useAppStore } from "@/lib/store";

interface SidebarProps {
  workspace: { id: string; name: string; slug: string };
  channels: Array<{
    id: string;
    name: string;
    type: string;
    icon?: string;
    parentId?: string;
    subChannels?: Array<{ id: string; name: string; type: string }>;
  }>;
  onChannelSelect: (channel: { id: string; name: string; type: string }) => void;
  onNavigate: (page: string) => void;
  currentPage: string;
  currentChannelId?: string;
}

export default function Sidebar({
  workspace,
  channels,
  onChannelSelect,
  onNavigate,
  currentPage,
  currentChannelId,
}: SidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    channels: true,
    dms: true,
  });
  const [expandedChannels, setExpandedChannels] = useState<Record<string, boolean>>({});

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const toggleChannel = (channelId: string) => {
    setExpandedChannels((prev) => ({ ...prev, [channelId]: !prev[channelId] }));
  };

  const publicChannels = channels.filter((c) => c.type === "public" || c.type === "private");
  const dmChannels = channels.filter((c) => c.type === "dm" || c.type === "group");

  return (
    <div className="w-[260px] bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Workspace Header */}
      <div className="p-3 border-b border-gray-200 flex items-center justify-between">
        <button className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-2 py-1.5 -ml-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">S</span>
          </div>
          <span className="font-semibold text-sm">{workspace.name}</span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
        </button>
        <div className="flex items-center gap-1">
          <button className="p-1.5 hover:bg-gray-100 rounded-md" onClick={() => onNavigate("notifications")}>
            <Bell className="w-4 h-4 text-gray-500" />
          </button>
          <button className="p-1.5 hover:bg-gray-100 rounded-md" onClick={() => onNavigate("settings")}>
            <Settings className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-2 py-2 space-y-0.5">
        <NavItem
          icon={<Home className="w-4 h-4" />}
          label="Home"
          active={currentPage === "home"}
          onClick={() => onNavigate("home")}
        />
        <NavItem
          icon={<Bot className="w-4 h-4" />}
          label="Agents"
          active={currentPage === "agents"}
          onClick={() => onNavigate("agents")}
          accent
        />
        <NavItem
          icon={<Users className="w-4 h-4" />}
          label="Members"
          active={currentPage === "members"}
          onClick={() => onNavigate("members")}
        />
        <NavItem
          icon={<Search className="w-4 h-4" />}
          label="Search"
          active={currentPage === "search"}
          onClick={() => onNavigate("search")}
          shortcut="⌘S"
        />
        <NavItem
          icon={<Plug className="w-4 h-4" />}
          label="Integrations"
          active={currentPage === "integrations"}
          onClick={() => onNavigate("integrations")}
        />
      </div>

      <div className="border-t border-gray-100 mx-2" />

      {/* Channels */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        <SectionHeader
          label="Channels"
          expanded={expandedSections.channels}
          onToggle={() => toggleSection("channels")}
          onAdd={() => onNavigate("new-channel")}
        />
        {expandedSections.channels && (
          <div className="space-y-0.5">
            {publicChannels.map((channel) => (
              <div key={channel.id}>
                <ChannelItem
                  channel={channel}
                  active={currentChannelId === channel.id}
                  hasChildren={!!channel.subChannels?.length}
                  expanded={expandedChannels[channel.id]}
                  onToggle={() => toggleChannel(channel.id)}
                  onClick={() => onChannelSelect(channel)}
                />
                {expandedChannels[channel.id] && channel.subChannels?.map((sub) => (
                  <ChannelItem
                    key={sub.id}
                    channel={sub}
                    active={currentChannelId === sub.id}
                    indent
                    onClick={() => onChannelSelect(sub)}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        <div className="mt-3" />

        {/* Meetings */}
        <NavItem
          icon={<Calendar className="w-4 h-4" />}
          label="Meetings"
          onClick={() => onNavigate("meetings")}
        />

        <div className="mt-3" />

        {/* Direct Messages */}
        <SectionHeader
          label="Direct Messages"
          expanded={expandedSections.dms}
          onToggle={() => toggleSection("dms")}
          onAdd={() => onNavigate("new-dm")}
        />
        {expandedSections.dms && (
          <div className="space-y-0.5">
            {dmChannels.map((channel) => (
              <ChannelItem
                key={channel.id}
                channel={channel}
                active={currentChannelId === channel.id}
                isDm
                onClick={() => onChannelSelect(channel)}
              />
            ))}
          </div>
        )}
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-gray-200 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
          <span className="text-xs font-medium text-gray-600">U</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">User</p>
        </div>
        <button className="p-1 hover:bg-gray-100 rounded">
          <Phone className="w-4 h-4 text-gray-400" />
        </button>
      </div>
    </div>
  );
}

function NavItem({
  icon,
  label,
  active,
  onClick,
  shortcut,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  shortcut?: string;
  accent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-sm transition-colors ${
        active
          ? "bg-blue-50 text-blue-700 font-medium"
          : "text-gray-700 hover:bg-gray-100"
      } ${accent && !active ? "text-blue-600" : ""}`}
    >
      <span className={active ? "text-blue-600" : accent ? "text-blue-500" : "text-gray-500"}>
        {icon}
      </span>
      <span className="flex-1 text-left">{label}</span>
      {shortcut && (
        <span className="text-xs text-gray-400">{shortcut}</span>
      )}
    </button>
  );
}

function SectionHeader({
  label,
  expanded,
  onToggle,
  onAdd,
}: {
  label: string;
  expanded: boolean;
  onToggle: () => void;
  onAdd?: () => void;
}) {
  return (
    <div className="flex items-center justify-between px-1 py-1 group">
      <button onClick={onToggle} className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700">
        {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        {label}
      </button>
      {onAdd && (
        <button onClick={onAdd} className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-gray-200 rounded transition-opacity">
          <Plus className="w-3.5 h-3.5 text-gray-500" />
        </button>
      )}
    </div>
  );
}

function ChannelItem({
  channel,
  active,
  hasChildren,
  expanded,
  onToggle,
  onClick,
  indent,
  isDm,
}: {
  channel: { id: string; name: string; type: string; icon?: string };
  active?: boolean;
  hasChildren?: boolean;
  expanded?: boolean;
  onToggle?: () => void;
  onClick?: () => void;
  indent?: boolean;
  isDm?: boolean;
}) {
  return (
    <div className={`flex items-center ${indent ? "pl-5" : ""}`}>
      {hasChildren && (
        <button onClick={onToggle} className="p-0.5 hover:bg-gray-200 rounded mr-0.5">
          {expanded ? <ChevronDown className="w-3 h-3 text-gray-400" /> : <ChevronRight className="w-3 h-3 text-gray-400" />}
        </button>
      )}
      <button
        onClick={onClick}
        className={`flex-1 flex items-center gap-2 px-2 py-1 rounded-md text-sm transition-colors ${
          active ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-700 hover:bg-gray-100"
        } ${!hasChildren && !indent ? "ml-4" : ""}`}
      >
        {isDm ? (
          <div className="w-5 h-5 rounded-full bg-gray-300 flex items-center justify-center shrink-0">
            <span className="text-[9px] font-medium text-gray-600">
              {channel.name.charAt(0).toUpperCase()}
            </span>
          </div>
        ) : channel.type === "private" ? (
          <Lock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
        ) : (
          <Hash className="w-3.5 h-3.5 text-gray-400 shrink-0" />
        )}
        <span className="truncate">{channel.name}</span>
      </button>
    </div>
  );
}
