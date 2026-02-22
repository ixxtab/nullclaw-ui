"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useMemo, useState } from "react";
import { useAppState } from "@/components/app-state";
import type { Artifact, Instance, Tool } from "@/types/dashboard";
import { Header, InstanceTabLink, MetricCard, Panel, TinyTag } from "@/components/dashboard/common";

function useInstanceOr404() {
  const params = useParams<{ id: string }>();
  const { instances } = useAppState();
  const instance = instances.find((i) => i.id === params.id);
  return { params, instance };
}

function InstanceHeader({ instance }: { instance: Instance }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{instance.name}</h1>
          <p className="mt-1 text-sm text-foreground-500">
            {instance.region} • v{instance.version} • {instance.status}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <InstanceTabLink href={`/instances/${instance.id}/overview`} label="Overview" />
          <InstanceTabLink href={`/instances/${instance.id}/workspace`} label="Workspace" />
          <InstanceTabLink href={`/instances/${instance.id}/tools`} label="Tools" />
          <InstanceTabLink href={`/instances/${instance.id}/artifacts`} label="Artifacts" />
          <InstanceTabLink href={`/instances/${instance.id}/privacy`} label="Privacy" />
          <InstanceTabLink href={`/instances/${instance.id}/logs`} label="Logs" />
        </div>
      </div>
    </div>
  );
}

function ArtifactsTable({ artifacts }: { artifacts: Artifact[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-default-200/20">
      <div className="grid grid-cols-12 bg-content2/50 px-4 py-2 text-xs text-foreground-500">
        <div className="col-span-5">Title</div>
        <div className="col-span-2">Kind</div>
        <div className="col-span-3">Tags</div>
        <div className="col-span-2">Created</div>
      </div>
      <div className="divide-y divide-default-200/20">
        {artifacts.map((a) => (
          <div key={a.id} className="grid grid-cols-12 px-4 py-3 text-sm">
            <div className="col-span-5 font-medium">{a.title}</div>
            <div className="col-span-2 text-foreground-400">{a.kind.toUpperCase()}</div>
            <div className="col-span-3 flex flex-wrap gap-1">
              {a.tags.map((tag) => (
                <TinyTag key={tag}>{tag}</TinyTag>
              ))}
            </div>
            <div className="col-span-2 text-xs text-foreground-500">{a.createdAt}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ToolCard({ tool, compact, onInstall }: { tool: Tool; compact?: boolean; onInstall?: () => void }) {
  return (
    <Card className="border border-border/50 bg-card/70 shadow-sm rounded-xl">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">{tool.name}</h3>
            <p className="text-xs text-foreground/50">
              {tool.category} • v{tool.version}
            </p>
          </div>
          {onInstall ? (
            <Button size="sm" onClick={onInstall}>
              Install
            </Button>
          ) : null}
        </div>

        {!compact ? <p className="text-sm text-foreground/70">{tool.description}</p> : null}

        <div className="flex flex-wrap gap-1">
          {tool.permissions.slice(0, compact ? 3 : 6).map((perm) => (
            <TinyTag key={perm}>{perm}</TinyTag>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function InstanceCard({ instance }: { instance: Instance }) {
  return (
    <Link href={`/instances/${instance.id}/overview`}>
      <Card className="cursor-pointer border border-border/50 bg-card/70 shadow-sm transition hover:bg-secondary/20 rounded-xl">
        <CardContent className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">{instance.name}</h3>
              <p className="text-xs text-foreground/50">
                {instance.region} • v{instance.version}
              </p>
            </div>
            <TinyTag>{instance.status}</TinyTag>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg border border-border/50 bg-secondary/30 p-2">CPU {instance.cpuPct}%</div>
            <div className="rounded-lg border border-border/50 bg-secondary/30 p-2">RAM {instance.ramMb}MB</div>
            <div className="rounded-lg border border-border/50 bg-secondary/30 p-2">Vault ON</div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function HomePageView() {
  const { instances, artifacts } = useAppState();
  const running = instances.filter((i) => i.status === "running").length;

  return (
    <div className="space-y-6">
      <Header title="Control Center" subtitle="Your private agent fleet with narrow tools." />

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Instances" value={String(instances.length)} hint={`${running} running`} />
        <MetricCard title="Artifacts" value={String(artifacts.length)} hint="Encrypted at rest (planned)" />
        <MetricCard title="Outbound" value="Allowlist" hint="Default deny" />
      </div>

      <Panel title="Active Instances" subtitle="Open an instance to view overview, tools, workspace, privacy and logs.">
        <div className="grid gap-3 md:grid-cols-2">
          {instances.map((inst) => (
            <InstanceCard key={inst.id} instance={inst} />
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function InstancesPageView() {
  const router = useRouter();
  const { instances, createInstance } = useAppState();
  const [isCreating, setIsCreating] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <Header title="Instances" subtitle="Create, run, update and destroy agent instances." />
        <Button
          disabled={isCreating}
          onClick={async () => {
            setIsCreating(true);
            try {
              const instance = await createInstance();
              router.push(`/instances/${instance.id}/overview`);
            } finally {
              setIsCreating(false);
            }
          }}
        >
          {isCreating ? "Creating..." : "New instance"}
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {instances.map((inst) => (
          <InstanceCard key={inst.id} instance={inst} />
        ))}
      </div>
    </div>
  );
}

export function InstanceOverviewPageView() {
  const { instance } = useInstanceOr404();
  const router = useRouter();
  const { startInstance, stopInstance, deleteInstance } = useAppState();
  const [busy, setBusy] = useState<"start" | "stop" | "delete" | null>(null);

  if (!instance) return <p>Instance not found</p>;

  return (
    <div className="space-y-6">
      <InstanceHeader instance={instance} />
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Status" value={instance.status} hint={`Uptime: ${instance.uptime}`} />
        <MetricCard title="Resources" value={`${instance.cpuPct}% / ${instance.ramMb}MB`} hint="CPU / RAM" />
        <MetricCard title="Vault" value={instance.vault.encrypted ? "Encrypted" : "Off"} hint="SQLCipher patch later" />
      </div>
      <Panel title="Quick Actions" subtitle="Connected to deployer backend.">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => router.push(`/instances/${instance.id}/workspace`)}>
            Open Workspace
          </Button>

          {instance.status === "running" ? (
            <Button
              variant="secondary"
              disabled={busy === "stop"}
              onClick={async () => {
                setBusy("stop");
                try {
                  await stopInstance(instance.id);
                } finally {
                  setBusy(null);
                }
              }}
            >
              {busy === "stop" ? "Stopping..." : "Stop"}
            </Button>
          ) : (
            <Button
              variant="secondary"
              disabled={busy === "start"}
              onClick={async () => {
                setBusy("start");
                try {
                  await startInstance(instance.id);
                } finally {
                  setBusy(null);
                }
              }}
            >
              {busy === "start" ? "Starting..." : "Start"}
            </Button>
          )}

          <Button
            variant="destructive"
            disabled={busy === "delete"}
            onClick={async () => {
              setBusy("delete");
              try {
                await deleteInstance(instance.id);
                router.push("/instances");
              } finally {
                setBusy(null);
              }
            }}
          >
            {busy === "delete" ? "Destroying..." : "Destroy"}
          </Button>
        </div>
      </Panel>
    </div>
  );
}

export function InstanceToolsPageView() {
  const { instance } = useInstanceOr404();
  const { tools } = useAppState();
  if (!instance) return <p>Instance not found</p>;

  const installed = tools.filter((t) => instance.installedToolIds.includes(t.id));

  return (
    <div className="space-y-6">
      <InstanceHeader instance={instance} />
      <Panel title="Installed Tools" subtitle="Tools equipped on this instance.">
        {installed.length === 0 ? (
          <p className="text-sm text-foreground-500">No tools installed.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {installed.map((tool) => (
              <ToolCard key={tool.id} tool={tool} compact />
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

export function InstanceWorkspacePageView() {
  const { instance } = useInstanceOr404();
  const { messagesByAgent, sendMessage } = useAppState();
  const [mode, setMode] = useState<"tasks" | "chat">("tasks");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  if (!instance) return <p>Instance not found</p>;

  const chatMessages = messagesByAgent[instance.id] || [];

  return (
    <div className="space-y-6">
      <InstanceHeader instance={instance} />
      <div className="flex gap-2">
        <Button variant={mode === "tasks" ? "default" : "secondary"} onClick={() => setMode("tasks")}>
          Tasks
        </Button>
        <Button variant={mode === "chat" ? "default" : "secondary"} onClick={() => setMode("chat")}>
          Chat
        </Button>
      </div>

      {mode === "tasks" ? (
        <Panel title="Tasks" subtitle="Form-driven execution for deterministic outputs.">
          <div className="grid gap-3 md:grid-cols-2">
            <Input placeholder="Target: 0x... / ENS / contract" />
            <Input placeholder="Chain: ethereum" />
            <Input placeholder="Mode: safe" />
            <Input placeholder="Output: report" />
          </div>
          <div className="mt-4 flex gap-2">
            <Button>Run</Button>
            <Button variant="secondary">Dry-run</Button>
          </div>
        </Panel>
      ) : (
        <Panel title="Chat" subtitle={`Chat with instance ${instance.id}`}>
          <div className="space-y-3">
            <Card className="border border-border/50 bg-secondary/30">
              <CardContent className="space-y-2 p-4 text-sm">
                {chatMessages.length === 0 ? (
                  <p>
                    <span className="font-semibold">assistant:</span> Ready to help. Send a message to the running agent.
                  </p>
                ) : (
                  chatMessages.map((msg) => (
                    <div key={msg.id}>
                      <span className="font-semibold">{msg.role}:</span> {msg.text}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
            <Textarea
              placeholder="Type your message..."
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button
              disabled={sending || !message.trim() || instance.status !== "running"}
              onClick={async () => {
                setSending(true);
                try {
                  await sendMessage(instance.id, message.trim());
                  setMessage("");
                } finally {
                  setSending(false);
                }
              }}
            >
              {sending ? "Sending..." : "Send"}
            </Button>
            {instance.status !== "running" ? (
              <p className="text-xs text-foreground-500">Start the instance before sending messages.</p>
            ) : null}
          </div>
        </Panel>
      )}
    </div>
  );
}

export function InstanceArtifactsPageView() {
  const { instance } = useInstanceOr404();
  const { artifacts } = useAppState();
  if (!instance) return <p>Instance not found</p>;

  const list = artifacts.filter((a) => a.instanceId === instance.id);

  return (
    <div className="space-y-6">
      <InstanceHeader instance={instance} />
      <Panel title="Artifacts" subtitle="Reports and outputs saved for this instance.">
        {list.length === 0 ? <p className="text-sm text-foreground-500">No artifacts yet.</p> : <ArtifactsTable artifacts={list} />}
      </Panel>
    </div>
  );
}

export function InstancePrivacyPageView() {
  const { instance } = useInstanceOr404();
  if (!instance) return <p>Instance not found</p>;

  return (
    <div className="space-y-6">
      <InstanceHeader instance={instance} />
      <div className="grid gap-4 md:grid-cols-2">
        <MetricCard title="Outbound Policy" value="Allowlist" hint="Default deny" />
        <MetricCard title="Secrets" value="Local" hint="Wipe anytime" />
      </div>
      <Panel title="Privacy Actions" subtitle="Paranoid path should be easy and obvious.">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary">Edit allowlist</Button>
          <Button variant="secondary">Export encrypted backup</Button>
          <Button variant="destructive">
            Wipe vault
          </Button>
        </div>
      </Panel>
    </div>
  );
}

export function InstanceLogsPageView() {
  const { instance } = useInstanceOr404();
  if (!instance) return <p>Instance not found</p>;

  return (
    <div className="space-y-6">
      <InstanceHeader instance={instance} />
      <Panel title="Logs" subtitle="Local logs with redaction.">
        <pre className="overflow-auto rounded-xl border border-default-200/20 bg-content2/60 p-4 text-xs text-foreground-600">
          {`[mock] ${instance.name} :: starting...\n[mock] tool: wallet-audit :: ok\n[mock] outbound: rpc.example.org :: allowed`}
        </pre>
      </Panel>
    </div>
  );
}

export function ToolsCatalogPageView() {
  const { instances, tools, installTool } = useAppState();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [targetInstanceId, setTargetInstanceId] = useState(instances[0]?.id ?? "");

  const categories = useMemo(() => {
    const set = new Set(tools.map((tool) => tool.category));
    return ["all", ...Array.from(set)];
  }, [tools]);

  const filtered = tools.filter((tool) => {
    const byCategory = category === "all" || tool.category === category;
    const q = query.trim().toLowerCase();
    const byQuery =
      q.length === 0 ||
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.permissions.join(" ").toLowerCase().includes(q);
    return byCategory && byQuery;
  });

  return (
    <div className="space-y-6">
      <Header title="Tools" subtitle="Capability catalog. Install tools onto instances." />

      <Panel title="Filters" subtitle="Wire this to your registry later.">
        <div className="grid gap-3 md:grid-cols-3">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search: approvals, osint, proxy" />

          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={targetInstanceId} onValueChange={setTargetInstanceId}>
            <SelectTrigger>
              <SelectValue placeholder="Install to..." />
            </SelectTrigger>
            <SelectContent>
              {instances.map((inst) => (
                <SelectItem key={inst.id} value={inst.id}>{inst.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Panel>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((tool) => (
          <ToolCard key={tool.id} tool={tool} onInstall={() => installTool(targetInstanceId, tool.id)} />
        ))}
      </div>
    </div>
  );
}

export function ArtifactsPageView() {
  const { artifacts } = useAppState();
  return (
    <div className="space-y-6">
      <Header title="Artifacts" subtitle="All saved outputs across instances." />
      <Panel title="All Artifacts" subtitle="Tag, export, compare.">
        <ArtifactsTable artifacts={artifacts} />
      </Panel>
    </div>
  );
}

export function PrivacyCenterPageView() {
  return (
    <div className="space-y-6">
      <Header title="Privacy Center" subtitle="Outbound policy, vault encryption, secrets and audit trails." />
      <div className="grid gap-4 md:grid-cols-2">
        <MetricCard title="Vault" value="Encryption ON" hint="SQLCipher patch to be applied later" />
        <MetricCard title="Outbound" value="Allowlist" hint="Default deny" />
      </div>
      <Panel title="Audit Trail" subtitle="Recent outbound activity + tool attribution.">
        <p className="text-sm text-foreground-500">No events.</p>
      </Panel>
    </div>
  );
}

export function SettingsPageView() {
  return (
    <div className="space-y-6">
      <Header title="Settings" subtitle="Theme, updates, account, integrations." />
      <Panel title="General" subtitle="Wire to your runtime config layer.">
        <div className="grid gap-3 md:grid-cols-2">
          <Input placeholder="Theme: Dark" />
          <Input placeholder="Update channel: Stable" />
        </div>
        <Separator className="my-4" />
        <div className="flex gap-2">
          <Button variant="secondary">Check updates</Button>
          <Button variant="secondary">Export config</Button>
        </div>
      </Panel>
    </div>
  );
}
