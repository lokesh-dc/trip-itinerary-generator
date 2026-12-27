import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import GuestTripStudio from "@/components/guest-trip-studio";

export const metadata: Metadata = { title: "Try a sample itinerary" };

export default function StudioPage() {
  return (
    <main className="travel-shell max-w-3xl pt-6 sm:pt-9">
      <Link href="/" className="travel-text-link"><ArrowLeft size={16} aria-hidden="true" /> Wayfarer</Link>
      <header className="mt-5 mb-6 border-b border-line pb-5">
        <h1 className="travel-section-title">Try the sample itinerary</h1>
        <p className="mt-3 max-w-xl leading-relaxed text-ink-2">This preloaded trip opens at the same result screen as an AI-generated trip. Try editing a day or adjusting the group costs.</p>
      </header>
      <GuestTripStudio />
    </main>
  );
}
