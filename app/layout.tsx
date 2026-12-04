import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { Chrome } from "./components/layout/Chrome";
import { ThemeProvider } from "./components/theme/ThemeProvider";
import { themeInitScript } from "./components/theme/themeScript";
import { ToastProvider } from "./components/ui/Toast";
import { TooltipProvider } from "./components/ui/Tooltip";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  axes: ["opsz"],
});

const siteUrl = process.env.NEXT_PUBLIC_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Belogoo — Stories worth your time",
    template: "%s · Belogoo",
  },
  description:
    "A calm place to write and read. Stories on technology, sport, and everything worth a second thought.",
  icons: {
    icon: [
      { url: "/favicon/b.ico" },
      { media: "(prefers-color-scheme: dark)", url: "/images/blog.ico" },
    ],
  },
  openGraph: {
    title: "Belogoo — Stories worth your time",
    description:
      "A calm place to write and read. Stories on technology, sport, and everything worth a second thought.",
    url: siteUrl,
    images: [
      {
        url: "/favicon/freepik__the-style-is-candid-image-photography-with-natural__70521.png",
        width: 1200,
        height: 630,
        alt: "Belogoo",
      },
    ],
    type: "website",
    siteName: "Belogoo",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0b" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider>
          <TooltipProvider delayDuration={300}>
            <ToastProvider>
              <Chrome>
                <Navbar />
              </Chrome>
              <main id="main" className="flex-1">
                {children}
              </main>
              <Chrome>
                <Footer />
              </Chrome>
            </ToastProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
