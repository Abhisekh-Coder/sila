"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Bot,
  MessageSquare,
  Search,
  Users,
  Zap,
  Shield,
  ArrowRight,
  CheckCircle,
  Sparkles,
} from "lucide-react";

export default function LandingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/workspace");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold">S</span>
            </div>
            <span className="text-xl font-bold">Sila</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 px-4 py-2">
              Sign in
            </Link>
            <Link
              href="/register"
              className="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl transition-colors"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-20 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Powered by Claude
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
            Where your team &<br />
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI work as one
            </span>
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Workspace agents that talk, listen, and execute all in one place, naturally.
            Custom Claude-powered agents live natively inside your team channels.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Start Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="#features"
              className="inline-flex items-center gap-2 px-6 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Learn more
            </Link>
          </div>
        </div>
      </section>

      {/* Product Screenshot Placeholder */}
      <section className="px-6 pb-20">
        <div className="max-w-5xl mx-auto">
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl border border-gray-200 shadow-xl overflow-hidden p-8">
            <div className="flex gap-4 h-[400px]">
              {/* Sidebar mock */}
              <div className="w-60 bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-purple-600" />
                  <span className="font-semibold text-sm">Sila</span>
                </div>
                <div className="space-y-1">
                  {["Agents", "Members", "Search"].map((item) => (
                    <div key={item} className="px-2 py-1.5 text-xs text-gray-600 rounded-md hover:bg-gray-50">
                      {item}
                    </div>
                  ))}
                  <div className="h-px bg-gray-100 my-2" />
                  <div className="text-[10px] text-gray-400 uppercase tracking-wider px-2 mb-1">Channels</div>
                  {["General", "Engineering", "Product Design", "GTM"].map((ch) => (
                    <div key={ch} className="px-2 py-1.5 text-xs text-gray-600 rounded-md flex items-center gap-1.5">
                      <span className="text-gray-400">#</span> {ch}
                    </div>
                  ))}
                </div>
              </div>
              {/* Chat mock */}
              <div className="flex-1 bg-white rounded-xl p-4 shadow-sm flex flex-col">
                <div className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                  <span className="text-gray-400">#</span> Engineering
                </div>
                <div className="flex-1 space-y-3">
                  <MockMessage name="Mith Patel" text="Can someone check the deployment status?" />
                  <MockMessage
                    name="Sila AI"
                    text="Checking deployment status... Latest deploy to production completed successfully 5 minutes ago. All health checks passing."
                    isAgent
                    color="#3B82F6"
                  />
                  <MockMessage name="Carl Huang" text="Nice! @Launch Ops AI can you create a launch checklist?" />
                  <MockMessage
                    name="Launch Ops AI"
                    text="Got it. Creating launch checklist with 8 items. I'll assign owners and track progress."
                    isAgent
                    color="#10B981"
                  />
                </div>
                <div className="mt-3 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-400">
                  Message Engineering...
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">
            Everything your team needs
          </h2>
          <p className="text-gray-500 text-center mb-16 max-w-xl mx-auto">
            AI agents are first-class participants in your workspace, not sidebar add-ons
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <Bot className="w-6 h-6" />,
                title: "AI Agents as Teammates",
                desc: "Custom Claude-powered agents live in channels, responding and acting alongside your team in real time.",
              },
              {
                icon: <MessageSquare className="w-6 h-6" />,
                title: "Message Scanning",
                desc: "Every message is scanned and matched to the right agent to respond or take action automatically.",
              },
              {
                icon: <Users className="w-6 h-6" />,
                title: "Collaborative AI Sessions",
                desc: "All agent sessions are shared so teams can work alongside each other to get things done, together.",
              },
              {
                icon: <Search className="w-6 h-6" />,
                title: "Cross-App Search",
                desc: "Find anything across your connected apps, conversations, and channels — instantly with AI.",
              },
              {
                icon: <Zap className="w-6 h-6" />,
                title: "99+ Integrations",
                desc: "Connect GitHub, Gmail, Google Drive, Notion, Linear, Figma, Slack import, and much more.",
              },
              {
                icon: <Shield className="w-6 h-6" />,
                title: "Enterprise Security",
                desc: "End-to-end encryption, SOC 2 compliance in progress, no data used for AI model training.",
              },
            ].map((feature) => (
              <div key={feature.title} className="bg-white p-6 rounded-2xl border border-gray-100 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to upgrade your team&apos;s workspace?</h2>
          <p className="text-gray-500 mb-8">
            Import from Slack or Microsoft Teams in minutes. Your AI-powered workspace awaits.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            Get Started Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">S</span>
            </div>
            <span className="text-sm font-semibold">Sila</span>
            <span className="text-xs text-gray-400">by Sila Intelligence Inc.</span>
          </div>
          <div className="text-xs text-gray-400">
            Y Combinator W26 &middot; Powered by Claude
          </div>
        </div>
      </footer>
    </div>
  );
}

function MockMessage({
  name,
  text,
  isAgent,
  color,
}: {
  name: string;
  text: string;
  isAgent?: boolean;
  color?: string;
}) {
  return (
    <div className="flex gap-2">
      <div
        className={`w-7 h-7 shrink-0 flex items-center justify-center text-[10px] font-bold ${
          isAgent ? "rounded-md text-white" : "rounded-full bg-gray-300 text-gray-600"
        }`}
        style={isAgent ? { backgroundColor: color } : undefined}
      >
        {name.charAt(0)}
      </div>
      <div>
        <span
          className="text-xs font-semibold"
          style={isAgent ? { color } : undefined}
        >
          {name}
        </span>
        {isAgent && (
          <span className="text-[9px] ml-1 px-1 py-0.5 bg-gray-100 text-gray-500 rounded">AI</span>
        )}
        <p className="text-xs text-gray-700 mt-0.5">{text}</p>
      </div>
    </div>
  );
}
