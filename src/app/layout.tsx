import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

// Inter is a variable font, so one request covers every weight; listing weights makes Turbopack's production build
// fail with "next/font/google queries have exactly one entry".
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Opright HRM", template: "%s · Opright HRM" },
  description: "Manage people, not paperwork.",
};

// Applies the saved theme before paint so dark mode never flashes light.
const themeScript = `try{var t=localStorage.getItem("opright-theme");if(t==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-background font-body text-on-background antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
