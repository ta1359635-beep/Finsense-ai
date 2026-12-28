import ThemeToggle from "./ThemeToggle";
import type { Metadata } from "next";

import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "FinSense AI",
  description: "Money questions, statement analysis and sourced finance search",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.variable} suppressHydrationWarning>
  <head>
    <script
      dangerouslySetInnerHTML={{
        __html: `var t;try{t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")`,
      }}
    />
  </head>
      <body>
        <header>
          <Link href="/" className="brand">FinSense</Link>
          <nav>
            <ThemeToggle />
          </nav>
        </header>
        {children}
        <footer>Educational information only, not financial advice.</footer>
      </body>
    </html>
  );
}