"use client";

import { useEffect, useRef } from "react";
import { format, isToday, isYesterday } from "date-fns";
import {
  MessageSquare,
  Smile,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Loader2,
} from "lucide-react";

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

interface MessageListProps {
  messages: Message[];
  onThreadClick: (messageId: string) => void;
  onReaction: (messageId: string, emoji: string) => void;
  currentUserId?: string;
}

export default function MessageList({
  messages,
  onThreadClick,
  onReaction,
  currentUserId,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const groupedByDate = groupMessagesByDate(messages);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-2">
      {groupedByDate.map(({ date, messages: dayMessages }) => (
        <div key={date}>
          <DateDivider date={date} />
          {dayMessages.map((msg, idx) => {
            const prevMsg = idx > 0 ? dayMessages[idx - 1] : null;
            const sameAuthor =
              prevMsg &&
              prevMsg.userId === msg.userId &&
              prevMsg.agentId === msg.agentId &&
              new Date(msg.createdAt).getTime() - new Date(prevMsg.createdAt).getTime() < 300000;

            return (
              <MessageRow
                key={msg.id}
                message={msg}
                compact={!!sameAuthor}
                onThreadClick={onThreadClick}
                onReaction={onReaction}
                currentUserId={currentUserId}
              />
            );
          })}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}

function MessageRow({
  message,
  compact,
  onThreadClick,
  onReaction,
  currentUserId,
}: {
  message: Message;
  compact: boolean;
  onThreadClick: (id: string) => void;
  onReaction: (id: string, emoji: string) => void;
  currentUserId?: string;
}) {
  const isAgent = !!message.agent;
  const sender = message.agent || message.user;
  const senderName = sender?.name || "Unknown";
  const time = format(new Date(message.createdAt), "h:mm a");

  // Parse agent action metadata
  let actionData: { status?: string; label?: string } | null = null;
  if (message.type === "agent_action" && message.metadata) {
    try {
      actionData = JSON.parse(message.metadata);
    } catch {}
  }

  return (
    <div className="message-row group relative px-2 py-1 -mx-2 rounded-lg">
      <div className="flex gap-3">
        {/* Avatar */}
        {!compact ? (
          <div className="shrink-0 mt-0.5">
            {isAgent ? (
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                style={{ backgroundColor: message.agent?.color || "#3B82F6" }}
              >
                {senderName.charAt(0)}
              </div>
            ) : (
              <div className="w-9 h-9 rounded-full bg-gray-300 flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600">
                  {senderName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="w-9 shrink-0 flex items-center justify-center">
            <span className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
              {format(new Date(message.createdAt), "h:mm")}
            </span>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {!compact && (
            <div className="flex items-baseline gap-2 mb-0.5">
              <span
                className={`text-sm font-semibold ${
                  isAgent ? "" : "text-gray-900"
                }`}
                style={isAgent ? { color: message.agent?.color } : undefined}
              >
                {senderName}
              </span>
              <span className="text-xs text-gray-400">{time}</span>
              {isAgent && (
                <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded font-medium">
                  AI
                </span>
              )}
            </div>
          )}

          {/* Message content */}
          <div className="text-sm text-gray-800 whitespace-pre-wrap break-words leading-relaxed">
            {renderContent(message.content)}
          </div>

          {/* Agent action card */}
          {actionData && (
            <div className="mt-2 border border-gray-200 rounded-lg p-3 bg-gray-50 inline-flex items-center gap-2">
              {actionData.status === "completed" ? (
                <CheckCircle2 className="w-4 h-4 text-green-500" />
              ) : actionData.status === "in_progress" ? (
                <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
              ) : (
                <Circle className="w-4 h-4 text-gray-400" />
              )}
              <span className="text-sm">{actionData.label}</span>
            </div>
          )}

          {/* Reactions */}
          {message.reactions && message.reactions.length > 0 && (
            <div className="flex gap-1 mt-1.5 flex-wrap">
              {message.reactions.map((r) => (
                <button
                  key={r.emoji}
                  onClick={() => onReaction(message.id, r.emoji)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors ${
                    r.reacted
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span>{r.emoji}</span>
                  <span>{r.count}</span>
                </button>
              ))}
            </div>
          )}

          {/* Thread indicator */}
          {(message.replyCount ?? 0) > 0 && (
            <button
              onClick={() => onThreadClick(message.id)}
              className="flex items-center gap-1.5 mt-1.5 text-xs text-blue-600 hover:text-blue-700 hover:underline"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {message.replyCount} {message.replyCount === 1 ? "reply" : "replies"}
            </button>
          )}
        </div>
      </div>

      {/* Hover actions */}
      <div className="message-actions absolute -top-3 right-2 bg-white border border-gray-200 rounded-lg shadow-sm flex items-center">
        <button
          onClick={() => onReaction(message.id, "👍")}
          className="p-1.5 hover:bg-gray-100 rounded-l-lg"
          title="React"
        >
          <Smile className="w-3.5 h-3.5 text-gray-500" />
        </button>
        <button
          onClick={() => onThreadClick(message.id)}
          className="p-1.5 hover:bg-gray-100"
          title="Reply in thread"
        >
          <MessageSquare className="w-3.5 h-3.5 text-gray-500" />
        </button>
        <button className="p-1.5 hover:bg-gray-100 rounded-r-lg" title="More">
          <MoreHorizontal className="w-3.5 h-3.5 text-gray-500" />
        </button>
      </div>
    </div>
  );
}

function renderContent(content: string) {
  // Simple markdown-like rendering
  const parts = content.split(/(\*\*.*?\*\*|`.*?`|@\w[\w\s]*\w)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="px-1 py-0.5 bg-gray-100 rounded text-xs font-mono text-pink-600">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("@")) {
      return (
        <span key={i} className="px-1 py-0.5 bg-blue-100 text-blue-700 rounded text-sm font-medium cursor-pointer hover:bg-blue-200">
          {part}
        </span>
      );
    }
    return part;
  });
}

function DateDivider({ date }: { date: string }) {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-gray-200" />
      <span className="text-xs font-medium text-gray-500 px-2">{date}</span>
      <div className="flex-1 h-px bg-gray-200" />
    </div>
  );
}

function groupMessagesByDate(messages: Message[]) {
  const groups: { date: string; messages: Message[] }[] = [];
  let currentDate = "";

  for (const msg of messages) {
    const msgDate = new Date(msg.createdAt);
    let dateLabel: string;

    if (isToday(msgDate)) {
      dateLabel = "Today";
    } else if (isYesterday(msgDate)) {
      dateLabel = "Yesterday";
    } else {
      dateLabel = format(msgDate, "MMMM d, yyyy");
    }

    if (dateLabel !== currentDate) {
      currentDate = dateLabel;
      groups.push({ date: dateLabel, messages: [] });
    }
    groups[groups.length - 1].messages.push(msg);
  }

  return groups;
}
