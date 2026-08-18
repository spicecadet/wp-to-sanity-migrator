import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import {
  ClerkProvider,
  OrganizationSwitcher,
  Show,
  SignInButton,
  UserButton,
} from "@clerk/nextjs";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vercel Technical Assessment",
  description: "AI-assisted WordPress migration platform for a modern Sanity + Next.js stack on Vercel.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider afterSignOutUrl="/">
      <html
        lang="en"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col bg-slate-950 text-slate-100">
          <nav className="flex items-center justify-between border-b border-white/10 px-6 py-3 md:px-10">
            <Link href="/" className="text-sm font-semibold tracking-tight text-white">
              WP → Sanity Migrator
            </Link>
            <div className="flex items-center gap-4">
              <Show when="signed-in">
                <Link
                  href="/dashboard"
                  className="text-sm font-medium text-slate-300 hover:text-white"
                >
                  Dashboard
                </Link>
                <OrganizationSwitcher
                  hidePersonal
                  afterSelectOrganizationUrl="/dashboard"
                  afterCreateOrganizationUrl="/dashboard"
                />
                <UserButton />
              </Show>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button className="rounded-full bg-violet-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-violet-300">
                    Sign in
                  </button>
                </SignInButton>
              </Show>
            </div>
          </nav>
          <div className="flex flex-1 flex-col">{children}</div>
        </body>
      </html>
    </ClerkProvider>
  );
}
