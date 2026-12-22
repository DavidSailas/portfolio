import type { Metadata } from "next";
import "./globals.css";
import ScrollEffects from "./components/ScrollEffects";

export const metadata: Metadata = {
  title: {
    default: "David Villondo — Software Engineer",
    template: "%s | David Villondo",
  },
  description: "Software Engineer based in Cebu, PH — portfolio of projects, experience, and skills.",
  openGraph: {
    title: "David Villondo — Software Engineer",
    description: "Portfolio of projects, experience, and skills.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-off focus:text-ink focus:text-xs focus:uppercase focus:tracking-widest"
        >
          Skip to content
        </a>
        <ScrollEffects />
        {children}
      </body>
    </html>
  );
}
