import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Citizen Friction Simulator",
  description: "Discover the hidden cost of government bureaucracy over your lifetime. Compare the legacy system to what a modern, automated system could look like.",
  keywords: ["government", "bureaucracy", "simulation", "taxes", "dmv", "modernization"],
  authors: [{ name: "Citizen Friction Simulator" }],
  openGraph: {
    title: "Citizen Friction Simulator",
    description: "See how much time and money the government system costs you over a lifetime",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Citizen Friction Simulator",
    description: "See how much time and money the government system costs you over a lifetime",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* Skip link for keyboard users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
        >
          Skip to main content
        </a>
        <main id="main-content">
          {children}
        </main>
      </body>
    </html>
  );
}
