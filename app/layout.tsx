import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Fraud Detection Pro", description: "AI fraud detection dashboard with action workflows" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
