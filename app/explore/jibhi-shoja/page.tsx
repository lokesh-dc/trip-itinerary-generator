import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, BedDouble, BusFront, CalendarDays, MapPin } from "lucide-react";
import { formatStopTime, sampleStudioPath, sampleTrip, travelPhotos } from "@/lib/sample-trip";

export const metadata: Metadata = {
  title: "Jibhi & Shoja",
  description: "A four-day sample itinerary from Delhi to Jibhi, Shoja, Jalori Pass and the Tirthan Valley.",
};

export default function JibhiGuide() {
  return (
    <main className="travel-shell pt-6 sm:pt-9">
      <Link href="/" className="travel-text-link"><ArrowLeft size={15} aria-hidden="true" /> Back to Wayfarer</Link>
      <section className="mt-6 grid items-center gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-14">
        <div>
          <p className="travel-eyebrow"><span className="travel-hairline" /> Himachal Pradesh, India</p>
          <h1 className="travel-page-title mt-4">Jibhi &amp; Shoja</h1>
          <p className="mt-4 max-w-[42ch] text-lg leading-relaxed text-ink-2">Four days in the hills, with Jibhi as your base and a little room left in every day.</p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-2">
            <li className="travel-fact"><MapPin size={16} aria-hidden="true" /> From Delhi</li>
            <li className="travel-fact"><CalendarDays size={16} aria-hidden="true" /> 4 days</li>
            <li className="travel-fact"><BusFront size={16} aria-hidden="true" /> Bus + cab</li>
          </ul>
          <Link href={sampleStudioPath} className="travel-button mt-7">Make it yours <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-travel-tint">
          <Image src={travelPhotos.jalori.src} alt={travelPhotos.jalori.alt} fill preload sizes="(min-width: 64rem) 58vw, 100vw" className="object-cover" />
        </div>
      </section>

      <div className="mt-12 grid gap-8 border-t border-line pt-8 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-20 lg:pt-12">
        <section aria-labelledby="guide-days">
          <h2 id="guide-days" className="travel-section-title">Day by day</h2>
          <nav aria-label="Jump to day" className="mt-4 flex flex-wrap gap-2">
            {sampleTrip.days.map((day, index) => (
              <a key={day.id} href={`#${day.id}`} className="travel-chip">Day {index + 1}</a>
            ))}
          </nav>
          <p className="mt-4 text-sm leading-relaxed text-ink-3">Suggested local times. Confirm transport schedules, trail access and entry fees before you go.</p>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {sampleTrip.days.map((day, index) => (
              <article key={day.id} id={day.id} className="scroll-mt-6 py-7 sm:py-8">
                <p className="travel-eyebrow">Day {index + 1} · {day.area}</p>
                <h3 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.5rem)] leading-tight tracking-[-.04em]">{day.title}</h3>
                <ol className="mt-5 space-y-4 border-l border-line pl-4 sm:pl-5">
                  {day.stops.map((stop) => (
                    <li key={stop.id} className="grid gap-x-5 gap-y-1 sm:grid-cols-[5.5rem_1fr]">
                      <p className="pt-0.5 text-xs font-semibold text-brand tabular-nums">{formatStopTime(stop.time)}</p>
                      <div>
                        <p className="font-semibold">{stop.title}</p>
                        <p className="mt-0.5 text-sm leading-relaxed text-ink-2">{stop.note}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="travel-fact mt-5 text-sm text-ink-2"><BedDouble size={17} aria-hidden="true" /> {day.stay}</p>
              </article>
            ))}
          </div>
        </section>
        <aside className="space-y-6 lg:pt-1">
          <div className="border border-line bg-travel-tint p-5 sm:p-6">
            <h2 className="font-display text-2xl tracking-[-.04em]">The route</h2>
            <ol className="travel-route mt-4 space-y-4 text-sm font-semibold">
              {["Delhi", "Aut", "Jibhi", "Shoja & Jalori Pass", "Tirthan Valley", "Aut → Delhi"].map((stop) => <li key={stop}>{stop}</li>)}
            </ol>
          </div>
          <section id="ridge-detour" className="scroll-mt-6 border-b border-line pb-6">
            <Image src={travelPhotos.ridge.src} alt={travelPhotos.ridge.alt} width={1000} height={561} sizes="(min-width: 64rem) 304px, 100vw" className="mb-4 aspect-video w-full rounded-sm object-cover" />
            <p className="travel-eyebrow">Optional detour</p>
            <h2 className="mt-1 font-display text-2xl tracking-[-.04em]">Raghupur Garh</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">Want a ridge walk instead of the lake? Swap it into your Jalori Pass day and check the trail conditions locally.</p>
          </section>
        </aside>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-7">
        <p className="text-sm text-ink-2">Make a copy to change the days, stops and pace.</p>
        <Link href={sampleStudioPath} className="travel-button">Make it yours <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </main>
  );
}
