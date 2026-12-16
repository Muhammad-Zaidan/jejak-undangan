import type { Metadata, Viewport } from "next";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Jejak Undangan", template: "%s · Jejak Undangan" },
  description: "Susun undangan pernikahan digital yang bergerak indah, gratis dan open source.",
};

export const viewport: Viewport = { themeColor: "#f4efe6" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
