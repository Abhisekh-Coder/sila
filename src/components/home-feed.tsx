"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  Phone,
  MessageSquare,
  CheckCircle,
  Circle,
  Clock,
  ArrowRight,
} from "lucide-react";

interface HomeFeedProps {
  userName: string;
  workspaceName: string;
}

export default function HomeFeed({ userName, workspaceName }: HomeFeedProps) {
  const [activeTab, setActiveTab] = useState<"foryou" | "tasks">("foryou");

  const today = new Date();
  const firstName = userName?.split(" ")[0] || "there";

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-lg font-bold">S</span>
          </div>
          <h1 className="text-xl font-bold">{firstName}&apos;s Home</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("foryou")}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "foryou"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            For You
          </button>
          <button
            onClick={() => setActiveTab("tasks")}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "tasks"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Tasks
          </button>
        </div>

        {activeTab === "foryou" ? (
          <ForYouFeed firstName={firstName} />
        ) : (
          <TasksFeed />
        )}
      </div>
    </div>
  );
}

function ForYouFeed({ firstName }: { firstName: string }) {
  const items = [
    {
      type: "standup",
      title: "Engineering Standup",
      subtitle: "3 participants in voice channel",
      channel: "engineering-voice",
      status: "Ongoing",
      action: "Join",
      actionColor: "blue",
    },
    {
      type: "meeting",
      title: "Weekly Product Sync",
      subtitle: "Recurring sync with product and engineering",
      channel: "Product Sync",
      status: null,
      action: "Join",
      actionColor: "blue",
    },
    {
      type: "task",
      title: "Fix login page redirect bug",
      subtitle: "Users are getting stuck on the login page after OAuth callback.",
      channel: "# engineering",
      status: "Overdue by 3 days",
      statusColor: "red",
      action: "Finish",
      actionColor: "blue",
    },
    {
      type: "task",
      title: "Review Q1 roadmap priorities",
      subtitle: "Product team needs sign-off on the Q1 roadmap before the board meeting.",
      channel: "# product",
      status: "Due Today",
      statusColor: "orange",
      action: "Finish",
      actionColor: "blue",
    },
    {
      type: "task",
      title: "Write API documentation for v2 endpoints",
      subtitle: "Document the new v2 REST API endpoints for external developers.",
      channel: "# docs",
      status: "Due Tomorrow",
      statusColor: "orange",
      action: "Finish",
      actionColor: "blue",
    },
    {
      type: "message",
      title: "Sarah Chen sent you a message",
      subtitle: '"Hey, can you review the PR I just opened? It touches the auth middleware."',
      time: "10m ago",
      action: "Reply",
      actionColor: "blue",
    },
  ];

  return (
    <div>
      {/* Date header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 rounded-full bg-green-500" />
        <span className="font-semibold text-sm">
          Today, {format(new Date(), "MMMM d")}
        </span>
        <span className="text-xs text-gray-400 ml-2">0 Completed</span>
      </div>

      <p className="text-sm text-gray-500 mb-4">Hey, {firstName}! You&apos;re all caught up!</p>

      {/* Feed items */}
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                {item.type === "standup" || item.type === "meeting" ? (
                  <Phone className="w-4 h-4 text-green-500" />
                ) : item.type === "task" ? (
                  <Circle className="w-4 h-4 text-orange-500" />
                ) : (
                  <MessageSquare className="w-4 h-4 text-blue-500" />
                )}
                <span className="font-medium text-sm">{item.title}</span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5 truncate">{item.subtitle}</p>
              <div className="flex items-center gap-2 mt-1">
                {item.channel && (
                  <span className="text-xs text-gray-400">{item.channel}</span>
                )}
                {item.status && (
                  <span className={`text-xs font-medium ${
                    item.statusColor === "red" ? "text-red-500" :
                    item.statusColor === "orange" ? "text-orange-500" :
                    "text-gray-500"
                  }`}>
                    {item.status}
                  </span>
                )}
                {item.time && (
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.time}
                  </span>
                )}
              </div>
            </div>
            <button className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
              {item.action}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function TasksFeed() {
  const tasks = [
    { title: "Create launch blocker checklist", status: "completed", assignees: 3 },
    { title: "Security Audit and Compliance Review", status: "in_progress", assignees: 2 },
    { title: "Update API documentation", status: "pending", assignees: 1 },
    { title: "Design system component audit", status: "pending", assignees: 2 },
  ];

  return (
    <div className="space-y-2">
      <div className="text-xs text-gray-500 mb-3">
        {tasks.filter((t) => t.status === "completed").length} of {tasks.length} completed
      </div>
      {tasks.map((task, idx) => (
        <div
          key={idx}
          className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors"
        >
          {task.status === "completed" ? (
            <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
          ) : task.status === "in_progress" ? (
            <Circle className="w-5 h-5 text-blue-500 shrink-0" />
          ) : (
            <Circle className="w-5 h-5 text-gray-300 shrink-0" />
          )}
          <span className={`flex-1 text-sm ${task.status === "completed" ? "text-gray-400 line-through" : "text-gray-800"}`}>
            {task.title}
          </span>
          <div className="flex -space-x-1">
            {Array.from({ length: task.assignees }).map((_, i) => (
              <div key={i} className="w-6 h-6 rounded-full bg-gray-300 border-2 border-white" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
