import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, PencilLine, Wallet } from "lucide-react";
import { formatSampleMoney, sampleStudioPath, sampleTripDraft, sampleTripPath } from "@/lib/sample-trip";

import { estimatedTotal, totalBudget } from "@/lib/trip-planning";

const planningSteps = [
  {
    icon: CalendarDays,
    title: "Set your trip details",
    description: "Choose where you’re going, when you can travel, and what you want to spend per person or for the whole group.",
  },
  {
    icon: MapPin,
    title: "Get a day-by-day plan",
    description: "Get an AI itinerary based on your transport, stay preferences and interests, with suggested stops, arrival times and source links.",
  },
  {
    icon: PencilLine,
    title: "Edit before you go",
    description: "Edit day-by-day details yourself or ask AI to revise the itinerary. Review estimated transport, stay, meal and entry costs, then save the itinerary when it works for you.",
  },
];

function SampleItineraryPreview() {
  const { itinerary, preferences } = sampleTripDraft;
  const day = itinerary.days[1];
  const budget = totalBudget(preferences);

  return (
    <article aria-labelledby="sample-preview-title" className="rounded-sm border border-line bg-travel-tint p-3 sm:p-5">
      <div className="rounded-sm border border-line bg-paper">
        <div className="border-b border-line px-4 py-4 sm:px-6">
          <p className="travel-eyebrow">Sample itinerary</p>
          <h2 id="sample-preview-title" className="mt-1 font-display text-3xl tracking-[-.05em] sm:text-[2.2rem]">{itinerary.title}</h2>
          <p className="mt-1 text-sm text-ink-2">{preferences.days} days · {preferences.travellers} travellers · Bus and local cab</p>
        </div>

        <div className="px-4 py-4 sm:px-6">
          <p className="text-sm font-bold">Day 2 · {day.location}</p>
          <ol className="mt-2 divide-y divide-line">
            {day.visits?.map((visit, index) => (
              <li key={index} className="grid grid-cols-[5.1rem_minmax(0,1fr)] items-baseline gap-x-2 py-2.5 text-sm sm:grid-cols-[6rem_minmax(0,1fr)]">
                <span className="text-xs font-bold text-brand tabular-nums">{visit.arrival}</span>
                <span className="text-ink-2">{visit.place}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-4 py-3 sm:px-6">
          <p className="flex items-center gap-2 text-sm text-ink-2">
            <Wallet size={16} className="shrink-0 text-brand" aria-hidden="true" />
            <span><strong className="text-ink">{formatSampleMoney(estimatedTotal(itinerary))}</strong> estimated{budget !== null && ` of ${formatSampleMoney(budget)} budget`}</span>
          </p>
          <Link href={sampleTripPath} className="travel-text-link">View itinerary <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <main>
      <section className="travel-shell travel-hero">
        <div className="travel-hero-copy">
          <p className="travel-eyebrow"><span className="travel-hairline" /> AI itinerary planner</p>
          <h1 className="travel-hero-title">Plan your trip, <em className="block">day by day.</em></h1>
          <p className="max-w-[44ch] text-[1.04rem] leading-relaxed text-ink-2 sm:text-lg">
            Tell Wayfarer where you want to go, how you like to travel, and what you want to spend. Get a day-by-day itinerary you can edit and save.
          </p>
          <div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href="/trips" className="travel-button">Plan a trip <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link href={sampleStudioPath} className="travel-text-link">Try the sample <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <p className="mt-2 text-sm text-ink-3">No account needed for the sample.</p>
          </div>
        </div>
        <SampleItineraryPreview />
      </section>

      <section id="how-it-works" aria-labelledby="planning-title" className="travel-shell mt-12 scroll-mt-8 border-t border-line pt-8 sm:mt-16 sm:pt-10">
        <h2 id="planning-title" className="travel-section-title">How it works</h2>
        <ol className="mt-5 divide-y divide-line sm:mt-7 sm:grid sm:grid-cols-3 sm:gap-7 sm:divide-y-0 lg:gap-10">
          {planningSteps.map(({ icon: Icon, title, description }) => (
            <li key={title} className="py-5 sm:py-0">
              <Icon size={22} strokeWidth={1.6} className="text-brand" aria-hidden="true" />
              <h3 className="mt-2 font-display text-2xl tracking-[-.04em]">{title}</h3>
              <p className="mt-2 max-w-[37ch] text-sm leading-relaxed text-ink-2">{description}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
