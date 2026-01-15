import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers/Providers";
import Navbar from "@/components/layout/Navbar";
import PageLoader from "@/components/ui/PageLoader";
import ScrollToTop from "@/components/ui/ScrollToTop";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "FarmWhole - Premium Farm-to-Table Products",
  description: "Experience the finest ethically raised poultry, goat, and cow products. Fresh farm products sourced directly from sustainable local farms to your doorstep.",
  keywords: ["farm products", "organic meat", "wholesale", "poultry", "sustainable farming"],
  openGraph: {
    title: "FarmWhole - Premium Farm-to-Table Products",
    description: "Fresh farm products sourced directly from sustainable local farms.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          <ScrollToTop />
          <PageLoader />
          <Navbar />
          <main className="min-h-screen">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}

