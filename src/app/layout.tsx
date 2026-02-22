import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: "nullclaw dashboard",
  description: "Deploy and manage nullclaw agents",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <Script id="ignore-wallet-extension-error" strategy="beforeInteractive">{`
          (function () {
            function shouldIgnore(msg, source) {
              return typeof msg === "string" &&
                msg.indexOf("Cannot redefine property: ethereum") !== -1 &&
                typeof source === "string" &&
                source.indexOf("chrome-extension://") !== -1;
            }
            window.addEventListener("error", function (e) {
              if (shouldIgnore(e.message, e.filename)) e.preventDefault();
            }, true);
            window.addEventListener("unhandledrejection", function (e) {
              var reason = e && e.reason;
              var msg = reason && reason.message ? reason.message : "";
              var stack = reason && reason.stack ? String(reason.stack) : "";
              if (shouldIgnore(msg, stack)) e.preventDefault();
            }, true);
          })();
        `}</Script>
      </head>
      <body className={`${inter.variable} ${jetbrains.variable} min-h-screen bg-background text-foreground antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
