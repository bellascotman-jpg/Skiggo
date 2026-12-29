import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Skiggo — Move. Send. Get it done.", template: "%s | Skiggo" },
  description: "Book local rides, send parcels and connect with skilled professionals. Skiggo is building a neighbourhood-first services network, starting in Onitsha, Nigeria.",
  applicationName: "Skiggo",
  icons: { icon: "/skiggo-mark.svg", shortcut: "/skiggo-mark.svg", apple: "/skiggo-mark.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
