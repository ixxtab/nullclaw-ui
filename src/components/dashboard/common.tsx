"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-foreground/70">{subtitle}</p>
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="border border-border/50 bg-card rounded-xl">
      <CardHeader className="flex flex-col items-start gap-1 border-b border-border/50 py-4 px-6">
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="text-xs text-foreground/50">{subtitle}</p>
      </CardHeader>
      <CardContent className="p-6">{children}</CardContent>
    </Card>
  );
}

export function MetricCard({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <Card className="border border-border/50 bg-card rounded-xl">
      <CardContent className="space-y-2 p-6">
        <p className="text-xs text-foreground/50">{title}</p>
        <p className="text-2xl font-semibold">{value}</p>
        <p className="text-xs text-foreground/40">{hint}</p>
      </CardContent>
    </Card>
  );
}

export function TinyTag({ children }: { children: React.ReactNode }) {
  return (
    <Badge variant="secondary" className="h-5 px-1.5 text-[11px] font-normal pointer-events-none">
      {children}
    </Badge>
  );
}

export function InstanceTabLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-border/50 bg-secondary px-3 py-1.5 text-xs text-foreground/70 transition hover:scale-[1.01] hover:bg-secondary/80 hover:text-foreground"
    >
      {label}
    </Link>
  );
}
