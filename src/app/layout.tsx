import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Caveat, Fraunces, Inter } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import Toasts from "@/components/Toasts";
import "./globals.css";

const serif = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT", "WONK"],
  variable: "--font-serif",
  display: "swap",
});
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand", display: "swap" });

export const metadata: Metadata = {
  title: "ClientFlow — Agency & Client Management",
  description: "Clients, projects, tasks and invoices for small agencies and studios, in one workspace.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${hand.variable}`}>
      <body>
        <StoreProvider>{children}</StoreProvider>
        <Toasts />
      </body>
    </html>
  );
}
