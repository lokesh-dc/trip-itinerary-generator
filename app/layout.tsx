import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import { Toaster } from "sonner";
import AccountMenu from "@/components/account-menu";
import { travelPhotos } from "@/lib/sample-trip";
import { getRequestUser } from "@/lib/supabase/request-context";
import "./globals.css";

const bodyFont = localFont({
  src: "./fonts/dm-sans.woff2",
  variable: "--font-dm-sans",
  weight: "400 700",
  display: "swap",
});

const displayFont = localFont({
  src: [
    { path: "./fonts/fraunces.woff2", weight: "400", style: "normal" },
    { path: "./fonts/fraunces-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Wayfarer — AI Itinerary Planner", template: "%s | Wayfarer" },
  description: "Build an editable day-by-day itinerary around your dates, budget, transport and interests.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getRequestUser();

  return (
    <html lang="en" className={`${bodyFont.variable} ${displayFont.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <header className="border-b border-line">
          <div className="travel-shell flex min-h-[74px] items-center justify-between gap-3 sm:min-h-[82px]">
            <Link href="/" className="flex shrink-0 items-center gap-2 text-ink">
              <Compass aria-hidden="true" size={23} strokeWidth={1.45} />
              <span className="font-display text-[1.65rem] tracking-[-.07em] sm:text-[1.85rem]">Wayfarer</span>
            </Link>
            <nav aria-label="Main navigation" className="flex items-center gap-4 text-sm font-semibold sm:gap-8">
              <Link href="/#how-it-works" className={user ? "travel-nav-link hidden sm:inline" : "travel-nav-link"}>How it works</Link>
              <Link href="/trips" className={user ? "travel-nav-link" : "travel-nav-link hidden sm:inline"}>My trips</Link>
              {!user && <Link href="/login" className="travel-nav-link sm:hidden">Sign in</Link>}
            </nav>
            {user ? (
              <AccountMenu name={user.name} email={user.email} avatarUrl={user.avatarUrl} />
            ) : (
              <Link href="/login" className="travel-text-link hidden sm:inline-flex">
                Sign in <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            )}
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="travel-shell mt-16 pb-8 sm:mt-24">
          <div className="flex flex-col gap-4 border-t border-line pt-6 text-sm text-ink-3 sm:flex-row sm:justify-between">
            <Link href="/" className="font-display text-xl text-ink">Wayfarer</Link>
            <details className="max-w-md sm:text-right">
              <summary className="cursor-pointer">Photo credits</summary>
              <ul className="mt-2 space-y-2">
                {Object.values(travelPhotos).map((photo) => (
                  <li key={photo.src}>
                    <a href={photo.source} className="underline underline-offset-2">{photo.title}</a>
                    {" by "}{photo.author}{" · "}
                    <a href={`https://creativecommons.org/licenses/by-sa/${photo.license}/`} className="underline underline-offset-2">CC BY-SA {photo.license}</a>
                    {" · cropped for display"}
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </footer>
        <Toaster richColors />
      </body>
    </html>
  );
}
