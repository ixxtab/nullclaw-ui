"use client";

import { AppStateProvider } from "@/components/app-state";
import { ExtensionErrorGuard } from "@/components/extension-error-guard";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ExtensionErrorGuard />
      <AppStateProvider>{children}</AppStateProvider>
    </>
  );
}
