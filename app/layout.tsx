import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EarnStock — Member Hub",
  description: "A demo dashboard for membership, tasks and account activity.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
