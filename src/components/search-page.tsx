"use client";

import { useState, useCallback } from "react";
import { Search, MessageSquare, Bot, User, Hash } from "lucide-react";
import { format } from "date-fns";

interface SearchPageProps {
  workspaceId: string;
  onNavigateToChannel: (channelId: string) => void;
}

export default function SearchPage({ workspaceId, onNavigateToChannel }: SearchPageProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);

    const res = await fetch(
      `/api/workspaces/${workspaceId}/search?q=${encodeURIComponent(query)}`
    );
    if (res.ok) {
      setResults(await res.json());
    }
    setLoading(false);
  }, [query, workspaceId]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto py-8 px-6">
        <h1 className="text-xl font-bold mb-6">Search Across Your Apps & Conversations with AI</h1>
        <p className="text-sm text-gray-500 mb-6">
          Find anything across your connected apps, conversations, and channels — instantly
        </p>

        {/* Search Input */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Search tasks, people, conversations..."
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
            autoFocus
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {["All", "Messages", "Files", "Channels", "People"].map((f) => (
            <button
              key={f}
              className="px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600"
            >
              {f}
            </button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Searching...</div>
        ) : results.length > 0 ? (
          <div className="space-y-2">
            {results.map((result: any) => (
              <button
                key={result.id}
                onClick={() => onNavigateToChannel(result.channelId)}
                className="w-full text-left p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2 mb-1">
                  {result.agent ? (
                    <div
                      className="w-5 h-5 rounded flex items-center justify-center text-white text-[10px] font-bold"
                      style={{ backgroundColor: result.agent.color }}
                    >
                      {result.agent.name.charAt(0)}
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-gray-300 flex items-center justify-center">
                      <span className="text-[10px] text-gray-600">
                        {result.user?.name?.charAt(0) || "?"}
                      </span>
                    </div>
                  )}
                  <span className="text-sm font-medium">
                    {result.agent?.name || result.user?.name || "Unknown"}
                  </span>
                  <span className="text-xs text-gray-400">
                    {format(new Date(result.createdAt), "MMM d, h:mm a")}
                  </span>
                  {result.channel && (
                    <span className="text-xs text-gray-400 flex items-center gap-0.5">
                      <Hash className="w-3 h-3" />
                      {result.channel.name}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-700 line-clamp-2">{result.content}</p>
              </button>
            ))}
          </div>
        ) : searched ? (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No results found for &ldquo;{query}&rdquo;</p>
          </div>
        ) : (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Search across all your workspace data</p>
          </div>
        )}
      </div>
    </div>
  );
}
