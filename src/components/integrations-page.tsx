"use client";

import { useState, useEffect } from "react";
import { ExternalLink, Check, Plus, Unplug } from "lucide-react";

interface Integration {
  id: string;
  name: string;
  type: string;
  icon?: string;
  connected: boolean;
  config?: string;
}

const INTEGRATION_CATALOG = [
  { type: "github", name: "GitHub", category: "Development", desc: "Repos, PRs, issues, and deployments", color: "#24292e", letter: "G" },
  { type: "gmail", name: "Gmail", category: "Google Workspace", desc: "Read and send emails, manage inbox", color: "#EA4335", letter: "M" },
  { type: "notion", name: "Notion", category: "Documents", desc: "Pages, databases, and workspace content", color: "#000000", letter: "N" },
  { type: "linear", name: "Linear", category: "Development", desc: "Issues, projects, and cycles", color: "#5E6AD2", letter: "L" },
  { type: "slack", name: "Slack", category: "Messaging & Import", desc: "Import channels, messages, and files", color: "#4A154B", letter: "S" },
  { type: "figma", name: "Figma", category: "Design", desc: "Design files, components, and comments", color: "#F24E1E", letter: "F" },
  { type: "gdrive", name: "Google Drive", category: "Documents", desc: "Files, folders, and shared drives", color: "#4285F4", letter: "D" },
  { type: "sentry", name: "Sentry", category: "Development", desc: "Error monitoring and performance", color: "#362D59", letter: "S" },
  { type: "posthog", name: "PostHog", category: "Analytics", desc: "Product analytics and feature flags", color: "#F9BD2B", letter: "P" },
  { type: "hubspot", name: "HubSpot", category: "CRM & Sales", desc: "Contacts, deals, and marketing", color: "#FF7A59", letter: "H" },
  { type: "stripe", name: "Stripe", category: "Payments", desc: "Payments, subscriptions, and invoices", color: "#635BFF", letter: "S" },
  { type: "intercom", name: "Intercom", category: "Communication", desc: "Customer messaging and support", color: "#1F8FED", letter: "I" },
];

interface IntegrationsPageProps {
  workspaceId: string;
}

export default function IntegrationsPage({ workspaceId }: IntegrationsPageProps) {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchIntegrations();
  }, [workspaceId]);

  const fetchIntegrations = async () => {
    const res = await fetch(`/api/workspaces/${workspaceId}/integrations`);
    if (res.ok) setIntegrations(await res.json());
  };

  const handleConnect = (type: string) => {
    const supported = ["github", "gmail", "notion"];
    if (supported.includes(type)) {
      window.location.href = `/api/integrations/${type}/authorize?workspaceId=${workspaceId}`;
    } else {
      alert(`${type} integration coming soon! Currently supported: GitHub, Gmail, Notion.`);
    }
  };

  const handleDisconnect = async (integrationId: string) => {
    await fetch(`/api/workspaces/${workspaceId}/integrations/${integrationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ connected: false }),
    });
    fetchIntegrations();
  };

  const connectedTypes = new Set(integrations.filter((i) => i.connected).map((i) => i.type));
  const categories = [...new Set(INTEGRATION_CATALOG.map((i) => i.category))];

  const filteredCatalog = filter === "all"
    ? INTEGRATION_CATALOG
    : filter === "connected"
    ? INTEGRATION_CATALOG.filter((i) => connectedTypes.has(i.type))
    : INTEGRATION_CATALOG.filter((i) => i.category === filter);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto py-8 px-6">
        <div className="mb-8">
          <h1 className="text-xl font-bold mb-1">App Integrations</h1>
          <p className="text-sm text-gray-500">
            Connect your tools to give agents context and enable cross-app search.
            {connectedTypes.size > 0 && (
              <span className="ml-2 text-green-600 font-medium">
                {connectedTypes.size} connected
              </span>
            )}
          </p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <FilterPill label="All" active={filter === "all"} onClick={() => setFilter("all")} />
          <FilterPill
            label={`Connected (${connectedTypes.size})`}
            active={filter === "connected"}
            onClick={() => setFilter("connected")}
          />
          {categories.map((cat) => (
            <FilterPill key={cat} label={cat} active={filter === cat} onClick={() => setFilter(cat)} />
          ))}
        </div>

        {/* Integration Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredCatalog.map((catalogItem) => {
            const connected = connectedTypes.has(catalogItem.type);
            const integrationRecord = integrations.find((i) => i.type === catalogItem.type);
            const configData = integrationRecord?.config ? JSON.parse(integrationRecord.config) : null;

            return (
              <div
                key={catalogItem.type}
                className={`border rounded-xl p-4 transition-all ${
                  connected
                    ? "border-green-200 bg-green-50/50"
                    : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: catalogItem.color }}
                    >
                      {catalogItem.letter}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{catalogItem.name}</h3>
                      <p className="text-[10px] text-gray-400">{catalogItem.category}</p>
                    </div>
                  </div>
                  {connected && <Check className="w-4 h-4 text-green-600" />}
                </div>

                <p className="text-xs text-gray-500 mb-3">{catalogItem.desc}</p>

                {connected && configData && (
                  <div className="text-[10px] text-gray-500 mb-2 bg-white rounded px-2 py-1 border border-gray-100">
                    {configData.username && `Connected as ${configData.username}`}
                    {configData.email && `Connected as ${configData.email}`}
                    {configData.workspace_name && `Workspace: ${configData.workspace_name}`}
                  </div>
                )}

                {connected ? (
                  <button
                    onClick={() => integrationRecord && handleDisconnect(integrationRecord.id)}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <Unplug className="w-3 h-3" />
                    Disconnect
                  </button>
                ) : (
                  <button
                    onClick={() => handleConnect(catalogItem.type)}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    Connect
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FilterPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
        active
          ? "border-blue-200 bg-blue-50 text-blue-700"
          : "border-gray-200 text-gray-600 hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );
}
