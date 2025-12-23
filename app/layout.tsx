import "./globals.css";
import type { Metadata } from "next";

const title = "Agentic Production Orchestrator";
const description =
  "Deterministic AI agent architecture with planner, worker, critic, and repair loop for enterprise-ready automation runs.";

export const metadata: Metadata = {
  title,
  description,
  icons: [
    {
      rel: "icon",
      url: "/favicon.ico"
    }
  ],
  openGraph: {
    title,
    description
  },
  twitter: {
    card: "summary_large_image",
    title,
    description
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
