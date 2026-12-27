import { samplePlanDays, sampleTrip, sampleTripDraft, type SampleDay } from "./sample-trip";
import { parseItineraryContent, type TripItinerary } from "./trip-planning";

const legacyKey = "wayfarer:jibhi-shoja:guest:v1";
export const guestStorageKey = "wayfarer:jibhi-shoja:guest:v2";

type GuestDraft = { days: SampleDay[]; slowMornings: boolean };

function readGuestDraft(raw: string | null, initialDays: SampleDay[]): GuestDraft {
  const fresh = { days: initialDays, slowMornings: false };
  if (!raw) return fresh;
  try {
    const saved = JSON.parse(raw) as GuestDraft;
    if (!Array.isArray(saved.days) || saved.days.length !== initialDays.length || typeof saved.slowMornings !== "boolean") return fresh;
    const stopIds = new Set<string>();
    const days = initialDays.map((day, index) => {
      const savedDay = saved.days[index];
      if (savedDay?.id !== day.id || !Array.isArray(savedDay.stops)) throw new Error("Invalid day");
      const stops = savedDay.stops.map((stop) => {
        if (!stop || typeof stop.id !== "string" || stopIds.has(stop.id)
          || typeof stop.title !== "string" || !stop.title.trim()
          || typeof stop.note !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(stop.time)
          || (stop.cost !== null && (!Number.isFinite(stop.cost) || stop.cost < 0))
          || (stop.locked !== undefined && typeof stop.locked !== "boolean")) throw new Error("Invalid stop");
        stopIds.add(stop.id);
        return stop;
      });
      return { ...day, stops };
    });
    return { days, slowMornings: saved.slowMornings };
  } catch {
    return fresh;
  }
}


export function loadGuestItinerary(storage: Pick<Storage, "getItem">): TripItinerary {
  const sample = sampleTripDraft.itinerary;
  const saved = storage.getItem(guestStorageKey);
  if (saved !== null) {
    try {
      return { ...sample, ...parseItineraryContent(JSON.parse(saved), sampleTripDraft.preferences.days, sample.sources.length) };
    } catch {
      // A corrupt or outdated draft can still fall back to the original guest edits.
    }
  }
  const previous = readGuestDraft(storage.getItem(legacyKey), sampleTrip.days);
  if (previous.days === sampleTrip.days) return sample;
  const extras = previous.days.flatMap((day) => day.stops).reduce((paise, stop) => paise + Math.round((stop.cost ?? 0) * 100), 0) / 100;
  return {
    ...sample,
    days: samplePlanDays(previous.days),
    costs: extras ? [...sample.costs, { label: "Personal extras", amount: extras }] : sample.costs,
  };
}
