import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { SITE_CONFIG } from "@/lib/site-config";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description:
    "Free privacy-first browser utility platform with 36 local tools for PDFs, image resizing, study notes, cover pages, GPA math, planners, and citations.",
  keywords: [
    "student tools",
    "free pdf tools",
    "cgpa calculator",
    "apa citation generator",
    "pomodoro timer",
    "assignment cover page",
    "study planner",
    "studentkit",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description:
    "Free privacy-first browser utility platform with 36 local tools for PDFs, image resizing, study notes, cover pages, GPA math, planners, and citations.",
    url: SITE_CONFIG.url,
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "StudentKit — Free All-in-One Student Utility Platform" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description:
    "Free privacy-first browser utility platform with 36 local tools for PDFs, image resizing, study notes, cover pages, GPA math, planners, and citations.",
    images: ["/og-image.jpg"],
  },
  verification: {
    google: "_WmFqOhj4R4FNTRalfB3-fNubJaTTmDvvfuzTJ6l34s",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('studentkit:theme');
    var dark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakartaSans.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-dot-grid flex min-h-full flex-col bg-[#faf8f5] text-zinc-950 dark:bg-[#09090d] dark:text-zinc-50">
        <ThemeProvider>
          <AnalyticsTracker />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
