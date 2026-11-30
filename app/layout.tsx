import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Relief Finance — Ethical Collections Console",
  description:
    "Relief Finance — AI-powered ethical debt collections and compliance platform prototype by Team Glory Coders.",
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
