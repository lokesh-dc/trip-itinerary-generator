"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import TripPlanEditor from "@/components/trip-plan-editor";
import { guestStorageKey, loadGuestItinerary } from "@/lib/guest-itinerary";
import { sampleTripDraft } from "@/lib/sample-trip";
import type { TripItinerary } from "@/lib/trip-planning";

const browserSubscribe = () => () => {};

export default function GuestTripStudio() {
  const ready = useSyncExternalStore(browserSubscribe, () => true, () => false);
  return ready ? <SampleEditor /> : <p role="status" className="py-8 text-sm text-ink-2">Opening the sample itinerary…</p>;
}

function SampleEditor() {
  const [itinerary, setItinerary] = useState(() => {
    try {
      return loadGuestItinerary(window.localStorage);
    } catch {
      return sampleTripDraft.itinerary;
    }
  });
  const [status, setStatus] = useState("");

  function update(next: TripItinerary) {
    setItinerary(next);
    try {
      window.localStorage.setItem(guestStorageKey, JSON.stringify(next));
      setStatus("Sample changes saved in this browser.");
    } catch {
      setStatus("This browser couldn’t save your changes. Keep this tab open to retain them.");
    }
  }

  return (
    <TripPlanEditor draft={{ ...sampleTripDraft, itinerary }} onChange={update} sample>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p role="status" className="text-sm text-ink-2">{status || "Sample edits stay in this browser."}</p>
        <Link href="/trips" className="travel-button">Plan your own trip <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </TripPlanEditor>
  );
}
