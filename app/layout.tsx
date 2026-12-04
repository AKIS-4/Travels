import { Suspense } from "react";
import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import AuthCookieSync from "@/components/auth/AuthCookieSync";
import { AuthProvider } from "@/components/auth/AuthProvider";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Anand Travels — Bibwewadi, Pune",
  description:
    "Car hire, tickets, Veena World tours, forex and cargo from our Bibwewadi desk. Request online, confirm on WhatsApp.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="antialiased">
        <AuthProvider>
          <Suspense fallback={null}>
            <AuthCookieSync />
          </Suspense>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
