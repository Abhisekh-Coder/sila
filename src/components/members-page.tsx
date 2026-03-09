"use client";

import { useState, useEffect } from "react";
import { UserPlus, Mail, Shield, Circle } from "lucide-react";

interface Member {
  id: string;
  role: string;
  user: { id: string; name: string; email: string; avatar?: string; status: string };
}

interface MembersPageProps {
  workspaceId: string;
}

export default function MembersPage({ workspaceId }: MembersPageProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [inviteError, setInviteError] = useState("");

  useEffect(() => {
    fetchMembers();
  }, [workspaceId]);

  const fetchMembers = async () => {
    const res = await fetch(`/api/workspaces/${workspaceId}/members`);
    if (res.ok) setMembers(await res.json());
  };

  const handleInvite = async () => {
    setInviteError("");
    const res = await fetch(`/api/workspaces/${workspaceId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: inviteEmail }),
    });
    if (res.ok) {
      setInviteEmail("");
      setShowInvite(false);
      fetchMembers();
    } else {
      const data = await res.json();
      setInviteError(data.error || "Failed to invite");
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "online": return "text-green-500";
      case "away": return "text-yellow-500";
      case "dnd": return "text-red-500";
      default: return "text-gray-400";
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto py-8 px-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold">Members</h1>
            <p className="text-sm text-gray-500">{members.length} members in this workspace</p>
          </div>
          <button
            onClick={() => setShowInvite(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
          >
            <UserPlus className="w-4 h-4" />
            Invite
          </button>
        </div>

        {/* Invite modal */}
        {showInvite && (
          <div className="mb-4 p-4 border border-blue-200 bg-blue-50 rounded-xl">
            <h3 className="text-sm font-semibold mb-2">Invite a team member</h3>
            <div className="flex gap-2">
              <input
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                onKeyDown={(e) => e.key === "Enter" && handleInvite()}
              />
              <button onClick={handleInvite} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm">
                Send Invite
              </button>
            </div>
            {inviteError && <p className="text-xs text-red-500 mt-1">{inviteError}</p>}
          </div>
        )}

        {/* Members list */}
        <div className="space-y-1">
          {members.map((member) => (
            <div key={member.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">
                    {member.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <Circle className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 fill-current ${statusColor(member.user.status)}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{member.user.name}</span>
                  {member.role === "admin" && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded font-medium flex items-center gap-0.5">
                      <Shield className="w-2.5 h-2.5" />
                      Admin
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  {member.user.email}
                </p>
              </div>
              <span className="text-xs text-gray-400 capitalize">{member.user.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
