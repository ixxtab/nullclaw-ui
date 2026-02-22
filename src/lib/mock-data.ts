import type { Artifact, Instance, Tool } from "@/types/dashboard";

export function seedInstances(): Instance[] {
  return [
    {
      id: "i-1",
      name: "alpha",
      status: "running",
      region: "eu-west",
      version: "0.1.0",
      uptime: "2h 14m",
      cpuPct: 7,
      ramMb: 128,
      vault: { encrypted: true, sqlcipher: false },
      installedToolIds: ["t-1", "t-2", "t-4"],
    },
    {
      id: "i-2",
      name: "ephemeral-ghost",
      status: "stopped",
      region: "us-east",
      version: "0.1.0",
      uptime: "0m",
      cpuPct: 0,
      ramMb: 64,
      vault: { encrypted: true, sqlcipher: false },
      installedToolIds: ["t-3"],
    },
  ];
}

export function seedTools(): Tool[] {
  return [
    {
      id: "t-1",
      name: "Wallet Approvals Audit",
      category: "Onchain",
      description: "Scan ERC20 approvals and generate revoke suggestions.",
      version: "0.1.2",
      permissions: ["rpc:read", "net:ethereum", "net:base", "store:artifact"],
    },
    {
      id: "t-2",
      name: "Token Quick DD",
      category: "Onchain",
      description: "Holders distribution and liquidity health heuristics.",
      version: "0.2.0",
      permissions: ["rpc:read", "net:ethereum", "store:artifact"],
    },
    {
      id: "t-3",
      name: "Founder OSINT Bundle",
      category: "OSINT",
      description: "Public footprint scan with allowlisted outbound only.",
      version: "0.1.0",
      permissions: ["net:http", "store:artifact", "redact:secrets"],
    },
    {
      id: "t-4",
      name: "Contract Sanity",
      category: "Security",
      description: "Proxy detection, owner powers and risky functions summary.",
      version: "0.1.4",
      permissions: ["rpc:read", "store:artifact"],
    },
    {
      id: "t-5",
      name: "Tx Trace",
      category: "Onchain",
      description: "Trace counterparties and bridges into a compact path graph.",
      version: "0.1.1",
      permissions: ["rpc:read", "store:artifact"],
    },
  ];
}

export function seedArtifacts(): Artifact[] {
  return [
    {
      id: "a-1",
      instanceId: "i-1",
      title: "Wallet approvals audit: 0x...b7",
      kind: "report",
      createdAt: "2026-02-22 02:10",
      tags: ["approvals", "base"],
    },
    {
      id: "a-2",
      instanceId: "i-1",
      title: "Token quick DD: $MEME",
      kind: "json",
      createdAt: "2026-02-21 23:44",
      tags: ["holders", "liquidity"],
    },
    {
      id: "a-3",
      instanceId: "i-2",
      title: "Contract sanity: 0x...c0",
      kind: "report",
      createdAt: "2026-02-21 18:03",
      tags: ["proxy", "owner"],
    },
  ];
}
