import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JevFace — direct model intuition",
  description: "Jev directly drives a parameterized face from text.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
