import type { SampleDay, SampleStop } from "./sample-trip";

export const guestStorageKey = "wayfarer:jibhi-shoja:guest:v1";

export type GuestDraft = { days: SampleDay[]; slowMornings: boolean };

export function readGuestDraft(raw: string | null, initialDays: SampleDay[]): GuestDraft {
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

export function putStop(days: SampleDay[], from: string, to: string, stop: SampleStop): SampleDay[] {
  return days.map((day) => {
    const existing = day.stops.some((item) => item.id === stop.id);
    if (day.id === to) {
      return { ...day, stops: existing ? day.stops.map((item) => item.id === stop.id ? stop : item) : [...day.stops, stop] };
    }
    if (day.id === from && existing) return { ...day, stops: day.stops.filter((item) => item.id !== stop.id) };
    return day;
  });
}

export function itineraryExtras(days: SampleDay[]) {
  return days.flatMap((day) => day.stops).reduce((paise, stop) => paise + Math.round((stop.cost ?? 0) * 100), 0) / 100;
}
