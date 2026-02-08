import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/components/StoreProvider";
import ThemeProvider from "@/components/ThemeProvider";
import NavBar from "@/components/NavBar";
import PageTransition from "@/components/PageTransition";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});

const bodyFont = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Mood Meditation",
  description: "Local-first mood check-ins with guided meditations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${displayFont.variable} ${bodyFont.variable} antialiased`}>
        <StoreProvider>
          <ThemeProvider>
            <div className="min-h-screen bg-base text-ink">
              <NavBar />
              <main className="mx-auto w-full max-w-4xl px-5 py-10">
                <PageTransition>{children}</PageTransition>
              </main>
              <footer className="mx-auto w-full max-w-4xl px-5 pb-10 text-xs uppercase tracking-[0.2em] text-ink/40">
                Mood Meditation · Local-first privacy
              </footer>
            </div>
          </ThemeProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
