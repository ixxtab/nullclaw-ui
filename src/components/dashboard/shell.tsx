"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/instances", label: "Instances" },
  { href: "/tools", label: "Tools" },
  { href: "/artifacts", label: "Artifacts" },
  { href: "/privacy", label: "Privacy" },
  { href: "/settings", label: "Settings" },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen text-foreground">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 h-screen w-72 shrink-0 border-r border-border/50 bg-background/50 p-5 backdrop-blur-md">
          <div className="mb-6 flex items-center justify-between">
            <div className="text-xl font-semibold tracking-tight">nullclaw</div>
            <Badge variant="default">
              UI
            </Badge>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Button
                  key={item.href}
                  asChild
                  variant={active ? "default" : "ghost"}
                  className="w-full justify-start h-11"
                >
                  <Link href={item.href}>{item.label}</Link>
                </Button>
              );
            })}
          </nav>

          <Card className="mt-8">
            <CardContent className="space-y-3 p-4">
              <div>
                <div className="text-sm font-medium">Vault</div>
                <div className="text-xs text-foreground/50">Encryption: ON</div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary">
                  Allowlist
                </Button>
                <Button size="sm" variant="destructive">
                  Wipe
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>

        <main className="flex-1">
          <div className="border-b border-border/50 bg-background/50 px-6 py-3 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Private execution • Zig tools • SQLCipher-ready</p>
              <div className="flex items-center gap-2">
                <Input
                  className="w-72 h-8"
                  placeholder="Search (instances, tools, artifacts)"
                />
                <Button size="sm">
                  Docs
                </Button>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-6xl px-6 py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
