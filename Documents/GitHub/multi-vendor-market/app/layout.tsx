import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";
import { AuthProvider } from "@/components/AuthProvider";
import { CartProvider } from "@/lib/cart";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zeoraz | The Elite Multi-Vendor Marketplace",
  description: "Experience the future of global commerce with Zeoraz. Curated high-performance electronics from verified vendors worldwide.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" data-scroll-behavior="smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen bg-background text-foreground selection:bg-indigo-500/30`}
      >
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1 w-full">
              {children}
            </main>
            <Chatbot />
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
