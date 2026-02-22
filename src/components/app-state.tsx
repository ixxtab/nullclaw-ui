"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Artifact, ChatMessage, Instance, Tool } from "@/types/dashboard";
import { seedArtifacts, seedTools } from "@/lib/mock-data";

type AppState = {
  instances: Instance[];
  tools: Tool[];
  artifacts: Artifact[];
  messagesByAgent: Record<string, ChatMessage[]>;
  refreshAgents: () => Promise<void>;
  createInstance: (input?: { model?: string; systemPrompt?: string }) => Promise<Instance>;
  startInstance: (id: string) => Promise<void>;
  stopInstance: (id: string) => Promise<void>;
  deleteInstance: (id: string) => Promise<void>;
  installTool: (instanceId: string, toolId: string) => void;
  sendMessage: (instanceId: string, message: string) => Promise<void>;
};

const AppStateContext = createContext<AppState | null>(null);

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

async function readJson(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.error || `request failed: ${response.status}`);
  }

  return payload;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [instances, setInstances] = useState<Instance[]>([]);
  const [tools] = useState<Tool[]>(() => seedTools());
  const [artifacts] = useState<Artifact[]>(() => seedArtifacts());
  const [installedByAgent, setInstalledByAgent] = useState<Record<string, string[]>>({});
  const [messagesByAgent, setMessagesByAgent] = useState<Record<string, ChatMessage[]>>({});

  const withLocalData = (remote: Instance[]) =>
    remote.map((agent) => ({
      ...agent,
      installedToolIds: installedByAgent[agent.id] || agent.installedToolIds || [],
      region: agent.region || "vps-local",
      version: agent.version || "v2",
      uptime: agent.uptime || "-",
      cpuPct: agent.cpuPct || 0,
      ramMb: agent.ramMb || 0,
      vault: agent.vault || { encrypted: true, sqlcipher: false },
    }));

  async function refreshAgents() {
    const payload = await readJson("/api/agents");
    const list = Array.isArray(payload) ? payload : [];
    setInstances(withLocalData(list));
  }

  useEffect(() => {
    refreshAgents().catch(console.error);

    const timer = setInterval(() => {
      refreshAgents().catch(console.error);
    }, 5000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(installedByAgent)]);

  async function createInstance(input?: { model?: string; systemPrompt?: string }) {
    const payload = await readJson("/api/agents", {
      method: "POST",
      body: JSON.stringify({
        model: input?.model || "openai/gpt-4o-mini",
        count: 1,
        systemPrompt: input?.systemPrompt || "",
      }),
    });

    const created = payload?.agents?.[0] as Instance | undefined;
    if (!created) {
      throw new Error("deployer returned empty result");
    }

    await refreshAgents();
    return created;
  }

  async function startInstance(id: string) {
    await readJson(`/api/agents/${id}/start`, { method: "POST" });
    await refreshAgents();
  }

  async function stopInstance(id: string) {
    await readJson(`/api/agents/${id}/stop`, { method: "POST" });
    await refreshAgents();
  }

  async function deleteInstance(id: string) {
    await readJson(`/api/agents/${id}`, { method: "DELETE" });
    setMessagesByAgent((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setInstalledByAgent((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    await refreshAgents();
  }

  function installTool(instanceId: string, toolId: string) {
    setInstalledByAgent((prev) => {
      const current = prev[instanceId] || [];
      return {
        ...prev,
        [instanceId]: Array.from(new Set([...current, toolId])),
      };
    });
  }

  async function sendMessage(instanceId: string, message: string) {
    const userMessage: ChatMessage = {
      id: uid(),
      role: "user",
      text: message,
      createdAt: new Date().toISOString(),
    };

    setMessagesByAgent((prev) => ({
      ...prev,
      [instanceId]: [...(prev[instanceId] || []), userMessage],
    }));

    try {
      const payload = await readJson(`/api/agents/${instanceId}/chat`, {
        method: "POST",
        body: JSON.stringify({ message }),
      });

      const assistantText =
        payload?.response || payload?.message || payload?.text || JSON.stringify(payload);

      const assistantMessage: ChatMessage = {
        id: uid(),
        role: "assistant",
        text: String(assistantText),
        createdAt: new Date().toISOString(),
      };

      setMessagesByAgent((prev) => ({
        ...prev,
        [instanceId]: [...(prev[instanceId] || []), assistantMessage],
      }));
    } catch (error: unknown) {
      const assistantMessage: ChatMessage = {
        id: uid(),
        role: "assistant",
        text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        createdAt: new Date().toISOString(),
      };

      setMessagesByAgent((prev) => ({
        ...prev,
        [instanceId]: [...(prev[instanceId] || []), assistantMessage],
      }));
    }
  }

  const value: AppState = {
    instances,
    tools,
    artifacts,
    messagesByAgent,
    refreshAgents,
    createInstance,
    startInstance,
    stopInstance,
    deleteInstance,
    installTool,
    sendMessage,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}
