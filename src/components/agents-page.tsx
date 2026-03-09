"use client";

import { useState, useEffect } from "react";
import { Plus, Power, Settings, Bot, X, Zap } from "lucide-react";

interface Agent {
  id: string;
  name: string;
  description?: string;
  color: string;
  active: boolean;
  autoScan: boolean;
  role?: string;
  systemPrompt?: string;
  integrations?: { integration: { name: string; type: string } }[];
  channels?: { channel: { id: string; name: string } }[];
}

interface AgentsPageProps {
  workspaceId: string;
  workspaceName: string;
}

export default function AgentsPage({ workspaceId, workspaceName }: AgentsPageProps) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [activeTab, setActiveTab] = useState<"create" | "tasks" | "connect">("create");

  useEffect(() => {
    fetchAgents();
  }, [workspaceId]);

  const fetchAgents = async () => {
    const res = await fetch(`/api/workspaces/${workspaceId}/agents`);
    if (res.ok) {
      const data = await res.json();
      setAgents(data);
    }
  };

  const toggleAgent = async (agent: Agent) => {
    await fetch(`/api/workspaces/${workspaceId}/agents/${agent.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !agent.active }),
    });
    fetchAgents();
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto py-8 px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-xl font-bold mb-1">Create & Manage {workspaceName} Agents</h1>
          <p className="text-sm text-gray-500">Customize AI to work for your team</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-gray-200">
          {(["create", "tasks", "connect"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
                activeTab === tab
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* AI Teammates Grid */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-500 mb-3">AI Teammates</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Create New Card */}
            <button
              onClick={() => {
                setEditingAgent(null);
                setShowCreate(true);
              }}
              className="border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:border-blue-400 hover:bg-blue-50 transition-colors min-h-[160px]"
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium">New Teammate</span>
            </button>

            {/* Agent Cards */}
            {agents.map((agent) => (
              <div
                key={agent.id}
                className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: agent.color }}
                    >
                      {agent.name.charAt(0)}
                    </div>
                    <span className="font-semibold text-sm">{agent.name}</span>
                  </div>
                  <button
                    onClick={() => {
                      setEditingAgent(agent);
                      setShowCreate(true);
                    }}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Settings className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                </div>

                {/* Connected apps tags */}
                <div className="flex flex-wrap gap-1 mb-2">
                  {agent.channels?.map((ac) => (
                    <span key={ac.channel.id} className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">
                      # {ac.channel.name}
                    </span>
                  ))}
                  {agent.integrations?.map((ai) => (
                    <span key={ai.integration.name} className="text-[10px] px-1.5 py-0.5 bg-green-50 text-green-700 rounded flex items-center gap-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      {ai.integration.name}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-gray-500 line-clamp-2 mb-3">
                  {agent.description || "No description"}
                </p>

                {/* Toggle */}
                <button
                  onClick={() => toggleAgent(agent)}
                  className={`relative w-9 h-5 rounded-full transition-colors ${
                    agent.active ? "bg-blue-500" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                      agent.active ? "translate-x-4" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Create/Edit Modal */}
        {showCreate && (
          <AgentModal
            agent={editingAgent}
            workspaceId={workspaceId}
            onClose={() => {
              setShowCreate(false);
              setEditingAgent(null);
            }}
            onSave={() => {
              setShowCreate(false);
              setEditingAgent(null);
              fetchAgents();
            }}
          />
        )}
      </div>
    </div>
  );
}

function AgentModal({
  agent,
  workspaceId,
  onClose,
  onSave,
}: {
  agent: Agent | null;
  workspaceId: string;
  onClose: () => void;
  onSave: () => void;
}) {
  const [name, setName] = useState(agent?.name || "");
  const [description, setDescription] = useState(agent?.description || "");
  const [role, setRole] = useState(agent?.role || "");
  const [systemPrompt, setSystemPrompt] = useState(agent?.systemPrompt || "");
  const [color, setColor] = useState(agent?.color || "#3B82F6");
  const [autoScan, setAutoScan] = useState(agent?.autoScan || false);
  const [saving, setSaving] = useState(false);

  const colors = ["#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#06B6D4", "#F97316"];

  const handleSave = async () => {
    setSaving(true);
    const url = agent
      ? `/api/workspaces/${workspaceId}/agents/${agent.id}`
      : `/api/workspaces/${workspaceId}/agents`;

    await fetch(url, {
      method: agent ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, role, systemPrompt, color, autoScan }),
    });

    setSaving(false);
    onSave();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="text-lg font-semibold">
            {agent ? "Edit Agent" : "Create New Agent"}
          </h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Avatar & Color */}
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center text-white text-2xl font-bold"
              style={{ backgroundColor: color }}
            >
              {name ? name.charAt(0) : <Bot className="w-8 h-8" />}
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full border-2 ${
                    color === c ? "border-gray-800 scale-110" : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Engineering Ops AI"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this agent do?"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
            />
          </div>

          {/* Role */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Role Definition</label>
            <textarea
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Describe the agent's responsibilities and behavior in natural language..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none resize-none"
            />
          </div>

          {/* System Prompt */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">System Prompt</label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Optional: Custom system prompt for the AI model..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none resize-none"
            />
          </div>

          {/* Auto-scan toggle */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Auto-scan messages</p>
              <p className="text-xs text-gray-500">Agent will automatically respond to relevant messages</p>
            </div>
            <button
              onClick={() => setAutoScan(!autoScan)}
              className={`relative w-10 h-6 rounded-full transition-colors ${
                autoScan ? "bg-blue-500" : "bg-gray-300"
              }`}
            >
              <div
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  autoScan ? "translate-x-[18px]" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 p-5 border-t border-gray-200">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || saving}
            className="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50"
          >
            {saving ? "Saving..." : agent ? "Save Changes" : "Create Agent"}
          </button>
        </div>
      </div>
    </div>
  );
}
