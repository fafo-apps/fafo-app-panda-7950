import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "Spain Travel Blog",
  description: "Your stories and photos from Spain.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-zinc-50 text-zinc-900`}>
        <header className="border-b border-zinc-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-10">
          <div className="mx-auto max-w-4xl px-4 py-4 flex items-center justify-between">
            <Link href="/" className="text-xl font-semibold">Spain Travel Blog</Link>
            <nav className="flex items-center gap-3 text-sm">
              <Link className="rounded-full border border-zinc-300 px-3 py-1.5 hover:bg-zinc-100" href="/">Home</Link>
              <Link className="rounded-full bg-black text-white px-3 py-1.5 hover:bg-zinc-800" href="/posts/new">New Post</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-8 min-h-[70vh]">{children}</main>
        <footer className="border-t border-zinc-200 py-6 text-center text-sm text-zinc-500 bg-white">
          Made with Next.js • Share your Spain memories
        </footer>
      </body>
    </html>
  );
}
