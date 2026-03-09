"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Send, Paperclip, Smile, AtSign, ListTodo, Plus } from "lucide-react";

interface MessageInputProps {
  channelName: string;
  onSend: (content: string) => void;
  onMentionAgent?: () => void;
  placeholder?: string;
}

export default function MessageInput({
  channelName,
  onSend,
  onMentionAgent,
  placeholder,
}: MessageInputProps) {
  const [content, setContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (!content.trim()) return;
    onSend(content.trim());
    setContent("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 200) + "px";
    }
  };

  return (
    <div className="px-4 pb-4">
      <div className="border border-gray-300 rounded-xl bg-white shadow-sm focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-100">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            handleInput();
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || `Message ${channelName}`}
          rows={1}
          className="w-full px-4 pt-3 pb-1 text-sm resize-none outline-none bg-transparent placeholder-gray-400"
        />
        <div className="flex items-center justify-between px-2 pb-2">
          <div className="flex items-center gap-0.5">
            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors" title="More options">
              <Plus className="w-4 h-4 text-gray-400" />
            </button>
            <button
              onClick={onMentionAgent}
              className="flex items-center gap-1 px-2 py-1 hover:bg-blue-50 rounded-md transition-colors text-xs font-medium text-blue-600"
            >
              <AtSign className="w-3.5 h-3.5" />
              Teammates
            </button>
            <button className="flex items-center gap-1 px-2 py-1 hover:bg-gray-100 rounded-md transition-colors text-xs font-medium text-gray-600">
              <ListTodo className="w-3.5 h-3.5" />
              Task
            </button>
            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
              <Paperclip className="w-4 h-4 text-gray-400" />
            </button>
            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
              <Smile className="w-4 h-4 text-gray-400" />
            </button>
          </div>
          <button
            onClick={handleSend}
            disabled={!content.trim()}
            className={`p-2 rounded-lg transition-colors ${
              content.trim()
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-gray-100 text-gray-400"
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
