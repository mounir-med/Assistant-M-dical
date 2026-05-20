import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedAgent AI | Système Multi-Agents Médical",
  description: "Plateforme d'analyse médicale intelligente alimentée par une architecture multi-agents locale.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
