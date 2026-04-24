import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LunchPilot — Auto-Order Team Lunch from Swiggy",
  description:
    "Set your team's budget and preferences — LunchPilot auto-orders the perfect office lunch every day via Swiggy. No WhatsApp chaos.",
  keywords: ["team lunch", "office food", "swiggy", "auto order", "lunch automation"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
