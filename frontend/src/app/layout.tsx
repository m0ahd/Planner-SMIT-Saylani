import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Planner | Project Kanban Board",
  description: "Private Kanban workspace for focused project execution.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
