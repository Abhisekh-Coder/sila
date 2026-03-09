"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import MessageList from "./message-list";
import MessageInput from "./message-input";

interface ThreadPanelProps {
  channelId: string;
  threadId: string;
  onClose: () => void;
}

export default function ThreadPanel({ channelId, threadId, onClose }: ThreadPanelProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [parentMessage, setParentMessage] = useState<any>(null);

  useEffect(() => {
    fetchThread();
  }, [threadId]);

  const fetchThread = async () => {
    // Fetch parent message
    const parentRes = await fetch(`/api/channels/${channelId}/messages?limit=100`);
    const allMessages = await parentRes.json();
    const parent = allMessages.find((m: any) => m.id === threadId);
    if (parent) setParentMessage(parent);

    // Fetch thread replies
    const res = await fetch(`/api/channels/${channelId}/messages?threadId=${threadId}`);
    const data = await res.json();
    setMessages(data);
  };

  const handleSend = async (content: string) => {
    const res = await fetch(`/api/channels/${channelId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, threadId }),
    });
    const msg = await res.json();
    setMessages((prev) => [...prev, msg]);

    // Poll for agent response after a short delay
    setTimeout(async () => {
      const res = await fetch(`/api/channels/${channelId}/messages?threadId=${threadId}`);
      const data = await res.json();
      setMessages(data);
    }, 3000);
  };

  return (
    <div className="w-[400px] border-l border-gray-200 flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <h3 className="font-semibold text-sm">Thread</h3>
        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Parent message */}
      {parentMessage && (
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold">
              {parentMessage.agent?.name || parentMessage.user?.name || "Unknown"}
            </span>
          </div>
          <p className="text-sm text-gray-700 line-clamp-3">{parentMessage.content}</p>
        </div>
      )}

      {/* Thread messages */}
      <MessageList
        messages={messages}
        onThreadClick={() => {}}
        onReaction={async (messageId, emoji) => {
          await fetch(`/api/channels/${channelId}/messages/${messageId}/reactions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ emoji }),
          });
          fetchThread();
        }}
      />

      {/* Input */}
      <MessageInput channelName="thread" onSend={handleSend} placeholder="Reply..." />
    </div>
  );
}
