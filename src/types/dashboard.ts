export type InstanceStatus = "running" | "stopped" | "deploying" | "error";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: string;
};

export type Instance = {
  id: string;
  name: string;
  status: InstanceStatus;
  region: string;
  version: string;
  uptime: string;
  cpuPct: number;
  ramMb: number;
  vault: { encrypted: boolean; sqlcipher: boolean };
  installedToolIds: string[];
  port?: number;
  createdAt?: string;
};

export type Tool = {
  id: string;
  name: string;
  category: string;
  description: string;
  version: string;
  permissions: string[];
};

export type Artifact = {
  id: string;
  instanceId: string;
  title: string;
  kind: "report" | "json" | "csv";
  createdAt: string;
  tags: string[];
};
