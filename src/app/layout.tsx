import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeSync } from "@/components/ThemeSync";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Moodboard Studio",
  description: "Generate a mood, see it applied across real UI patterns.",
};

const foucScript = `(function(){try{var n=localStorage.getItem('activeTheme')||'slate';var p={slate:{background:'#0f172a',foreground:'#f8fafc',primary:'#3b82f6'},ember:{background:'#1c0f09',foreground:'#fef2e4',primary:'#f97316'},frost:{background:'#0c1a24',foreground:'#e8f4fd',primary:'#38bdf8'},midnight:{background:'#07090f',foreground:'#e4e8f7',primary:'#4f46e5'},forest:{background:'#0b150d',foreground:'#ecf5ee',primary:'#16a34a'},rose:{background:'#1a0c10',foreground:'#fce7ec',primary:'#ec4899'}};var t=p[n]||p['slate'];var r=document.documentElement;r.style.setProperty('--background',t.background);r.style.setProperty('--foreground',t.foreground);r.style.setProperty('--primary',t.primary);}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: foucScript }} />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
