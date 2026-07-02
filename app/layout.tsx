import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cinch Playground",
  description: "Run Python and JavaScript in a secure Cinch sandbox.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
