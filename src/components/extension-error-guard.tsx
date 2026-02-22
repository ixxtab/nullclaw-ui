"use client";

import { useEffect } from "react";

function isWalletInjectionError(event: ErrorEvent | PromiseRejectionEvent) {
  const message =
    "message" in event && typeof event.message === "string"
      ? event.message
      : "reason" in event && event.reason instanceof Error
        ? event.reason.message
        : "";

  const source =
    "filename" in event && typeof event.filename === "string"
      ? event.filename
      : "reason" in event && event.reason && typeof event.reason === "object" && "stack" in event.reason
        ? String((event.reason as { stack?: string }).stack || "")
        : "";

  return source.includes("chrome-extension://") && message.includes("Cannot redefine property: ethereum");
}

export function ExtensionErrorGuard() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      if (isWalletInjectionError(event)) {
        event.preventDefault();
      }
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isWalletInjectionError(event)) {
        event.preventDefault();
      }
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);

    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  return null;
}
