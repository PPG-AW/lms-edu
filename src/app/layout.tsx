import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LMS Edu - Sistem Pembelajaran Online",
  description: "Platform pembelajaran online dengan fitur kuis matematika interaktif",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
