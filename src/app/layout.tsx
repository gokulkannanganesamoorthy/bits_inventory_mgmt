import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Sunmount PRO",
  description: "Enterprise Inventory High Contrast",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex bg-white text-black antialiased tracking-tight font-sans">
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0 bg-white">
          {children}
        </main>
      </body>
    </html>
  );
}
