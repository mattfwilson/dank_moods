import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Urbanist } from "next/font/google";
import "./globals.css";
import { ThemeSync } from "@/components/ThemeSync";
import { Providers } from "@/components/Providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Moodboard Studio",
  description: "Generate a mood, see it applied across real UI patterns.",
};

const foucScript = `(function(){try{var n=localStorage.getItem('activeTheme')||'slate';var m=localStorage.getItem('activeMode')||'dark';var dark={slate:{background:'#0f172a',foreground:'#f8fafc',primary:'#3b82f6'},ember:{background:'#1c0f09',foreground:'#fef2e4',primary:'#f97316'},frost:{background:'#0c1a24',foreground:'#e8f4fd',primary:'#38bdf8'},midnight:{background:'#07090f',foreground:'#e4e8f7',primary:'#4f46e5'},forest:{background:'#0b150d',foreground:'#ecf5ee',primary:'#16a34a'},rose:{background:'#1a0c10',foreground:'#fce7ec',primary:'#ec4899'}};var light={slate:{background:'#f8fafc',foreground:'#0f172a',primary:'#3b82f6'},ember:{background:'#fef9f5',foreground:'#1c0f09',primary:'#f97316'},frost:{background:'#f0f9ff',foreground:'#0c1a24',primary:'#38bdf8'},midnight:{background:'#f5f6ff',foreground:'#07090f',primary:'#4f46e5'},forest:{background:'#f0fdf4',foreground:'#0b150d',primary:'#16a34a'},rose:{background:'#fff1f2',foreground:'#1a0c10',primary:'#ec4899'}};var p=m==='light'?light:dark;var t=p[n]||p['slate'];var r=document.documentElement;r.style.setProperty('--background',t.background);r.style.setProperty('--foreground',t.foreground);r.style.setProperty('--primary',t.primary);if(m==='dark')r.classList.add('dark');else r.classList.remove('dark');}catch(e){}})();`;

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
      <body className={`${inter.variable} ${jetbrainsMono.variable} ${urbanist.variable} font-sans antialiased`}>
        <ThemeSync />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
