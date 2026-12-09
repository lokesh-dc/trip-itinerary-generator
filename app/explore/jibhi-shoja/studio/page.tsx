import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import GuestTripStudio from "@/components/guest-trip-studio";
import { sampleTripPath } from "@/lib/sample-trip";

export const metadata: Metadata = { title: "Design Jibhi & Shoja" };

export default function StudioPage() {
  return (
    <main className="travel-shell pt-6 sm:pt-9">
      <Link href={sampleTripPath} className="travel-text-link"><ArrowLeft size={16} aria-hidden="true" /> Trip guide</Link>
      <header className="mt-6 border-b border-line pb-6 sm:mt-8 sm:pb-8">
        <p className="travel-eyebrow"><span className="travel-hairline" /> Your itinerary · Jibhi &amp; Shoja</p>
        <h1 className="travel-page-title mt-3">Make it yours.</h1>
        <p className="mt-3 max-w-xl leading-relaxed text-ink-2">Change the stops, leave room for detours, and see what your draft costs as you go.</p>
      </header>
      <GuestTripStudio />
    </main>
  );
}
