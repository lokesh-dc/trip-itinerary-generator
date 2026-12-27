import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import TripItineraryView from "@/components/trip-itinerary";
import { sampleStudioPath, sampleTripDraft } from "@/lib/sample-trip";

export const metadata: Metadata = {
  title: "Jibhi & Shoja sample itinerary",
  description: "See what a Wayfarer itinerary looks like, including visits, arrival times, places to stay, and estimated group costs.",
};

export default function JibhiGuide() {
  return (
    <main className="travel-shell max-w-3xl pt-6 sm:pt-9">
      <Link href="/" className="travel-text-link"><ArrowLeft size={16} aria-hidden="true" /> Wayfarer</Link>
      <header className="my-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
        <h1 className="travel-section-title">Sample itinerary</h1>
        <Link href={sampleStudioPath} className="travel-button">Edit the sample <ArrowRight size={16} aria-hidden="true" /></Link>
      </header>
      <TripItineraryView plan={sampleTripDraft.itinerary} preferences={sampleTripDraft.preferences} sample />
    </main>
  );
}
