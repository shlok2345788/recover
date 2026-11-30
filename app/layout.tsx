import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kithara — Ethical Collections Console",
  description:
    "Kithara — AI-powered ethical debt collections and compliance platform prototype by Team Glory Coders.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
