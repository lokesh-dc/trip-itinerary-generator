"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Undo2 } from "lucide-react";
import TripItineraryView from "@/components/trip-itinerary";
import { assertTripBudget, parseItineraryContent, type PlanDay, type PlanVisit, type TripDraft, type TripItinerary } from "@/lib/trip-planning";

const field = "travel-field";
const label = "travel-field-label";

type VisitMove = { visit: PlanVisit; target: number };

type Edit =
  | { kind: "day"; index: number; day: PlanDay; moves: VisitMove[] }
  | { kind: "overview"; overview: Pick<TripItinerary, "title" | "summary" | "route" | "costs">; tips: string };

export default function TripPlanEditor({ draft, onChange, sample = false, children }: {
  draft: TripDraft;
  onChange: (itinerary: TripItinerary) => void;
  sample?: boolean;
  children?: ReactNode;
}) {
  const [edit, setEdit] = useState<Edit | null>(null);
  const [previous, setPrevious] = useState<TripItinerary | null>(null);
  const [error, setError] = useState("");
  const { itinerary, preferences } = draft;
  const editorHeading = useRef<HTMLHeadingElement>(null);
  const editKind = edit?.kind;

  useEffect(() => {
    if (editKind) editorHeading.current?.focus();
  }, [editKind]);

  function open(next: Edit | null) {
    setError("");
    setEdit(next);
  }

  function apply(next: TripItinerary) {
    try {
      const content = parseItineraryContent(next, preferences.days, itinerary.sources.length);
      const validated = { ...next, ...content };
      assertTripBudget(validated, preferences);
      setPrevious(itinerary);
      onChange(validated);
      open(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check the itinerary and try again.");
    }
  }

  if (edit?.kind === "day") {
    const targets = itinerary.days.flatMap((day, index) => {
      if (!day.visits || index === edit.index || day.visits.length + edit.moves.filter((move) => move.target === index).length >= 6) return [];
      return [{ index, label: `Day ${index + 1} · ${day.location}` }];
    });
    return (
      <section aria-labelledby="edit-trip-day">
        <h3 id="edit-trip-day" ref={editorHeading} tabIndex={-1} className="font-display text-2xl">Edit day {edit.index + 1}</h3>
        <form className="mt-4 space-y-4" onSubmit={(event) => {
          event.preventDefault();
          const days = itinerary.days.map((day, index) => {
            if (index === edit.index) return { ...edit.day, sourceIds: [] };
            const moved = edit.moves.filter((move) => move.target === index).map((move) => move.visit);
            return moved.length ? { ...day, visits: [...(day.visits ?? []), ...moved] } : day;
          });
          apply({ ...itinerary, days });
        }}>
          <DayFields
            day={edit.day}
            onChange={(day) => setEdit({ ...edit, day })}
            targets={targets}
            onMove={(visitIndex, target) => {
              const visits = edit.day.visits;
              const visit = visits?.[visitIndex];
              if (!visit || !visits || visits.length <= 1 || !targets.some((item) => item.index === target)) return;
              setEdit({
                ...edit,
                day: { ...edit.day, visits: visits.filter((_, index) => index !== visitIndex) },
                moves: [...edit.moves, { visit, target }],
              });
            }}
          />
          {edit.moves.length > 0 && <p role="status" className="text-sm text-ink-2">{edit.moves.length} {edit.moves.length === 1 ? "visit will move" : "visits will move"} when you apply changes.</p>}
          <EditActions error={error} onCancel={() => open(null)} />
        </form>
      </section>
    );
  }

  if (edit?.kind === "overview") {
    const { overview, tips } = edit;
    return (
      <section aria-labelledby="edit-trip-overview">
        <h3 id="edit-trip-overview" ref={editorHeading} tabIndex={-1} className="font-display text-2xl">Edit itinerary overview</h3>
        <form className="mt-4 space-y-4" onSubmit={(event) => {
          event.preventDefault();
          apply({ ...itinerary, ...overview, tips: tips.split("\n").map((tip) => tip.trim()).filter(Boolean) });
        }}>
          {([["title", "Trip name", 120], ["summary", "Summary", 2000], ["route", "Route", 1000]] as const).map(([key, text, max]) => (
            <label key={key} className={label}>{text}
              <textarea required rows={key === "title" ? 1 : 3} maxLength={max} value={overview[key]} onChange={(event) => setEdit({ ...edit, overview: { ...overview, [key]: event.target.value } })} className={field} />
            </label>
          ))}
          <label className={label}>Before you go · one tip per line
            <textarea rows={3} maxLength={10000} value={tips} onChange={(event) => setEdit({ ...edit, tips: event.target.value })} className={field} />
          </label>
          <fieldset className="space-y-3">
            <legend className="mb-2 text-sm font-bold">Estimated group costs · INR</legend>
            {overview.costs.map((cost, index) => (
              <label key={index} className={label}>{cost.label}
                <input required type="number" min={0} max={200000000} step="0.01" value={cost.amount} className={field} onChange={(event) => {
                  const amount = Number(event.target.value);
                  setEdit({ ...edit, overview: { ...overview, costs: overview.costs.map((item, i) => i === index ? { ...item, amount } : item) } });
                }} />
              </label>
            ))}
          </fieldset>
          <EditActions error={error} onCancel={() => open(null)} />
        </form>
      </section>
    );
  }

  return (
    <>
      {previous && <button type="button" className="travel-text-link mb-2" onClick={() => { onChange(previous); setPrevious(null); }}><Undo2 size={16} aria-hidden="true" /> Undo last edit</button>}
      <TripItineraryView
        plan={itinerary}
        preferences={preferences}
        sample={sample}
        onEditDay={(index) => open({ kind: "day", index, day: itinerary.days[index], moves: [] })}
        onEditOverview={() => open({ kind: "overview", overview: { title: itinerary.title, summary: itinerary.summary, route: itinerary.route, costs: itinerary.costs }, tips: itinerary.tips.join("\n") })}
      />
      {children}
    </>
  );
}

function EditActions({ error, onCancel }: { error: string; onCancel: () => void }) {
  return (
    <>
      {error && <p role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onCancel} className="travel-text-link">Cancel</button>
        <button className="travel-button">Apply changes</button>
      </div>
    </>
  );
}

function DayFields({ day, onChange, targets, onMove }: {
  day: PlanDay;
  onChange: (day: PlanDay) => void;
  targets: { index: number; label: string }[];
  onMove: (visitIndex: number, target: number) => void;
}) {
  const visits = day.visits;

  function updateVisit(index: number, next: PlanVisit) {
    onChange({ ...day, visits: visits?.map((visit, i) => i === index ? next : visit) });
  }

  function move(index: number, target: number) {
    if (!visits || target < 0 || target >= visits.length) return;
    const reordered = [...visits];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    onChange({ ...day, visits: reordered });
  }

  return (
    <>
      {([["title", "Title", 160], ["location", "Location", 160], ["arrival", "Arrival window · local time", 300], ["stay", "Stay area and lodging type", 1000]] as const).map(([key, text, max]) => (
        <label key={key} className={label}>{text}
          <textarea required={key === "title" || key === "location"} rows={key === "stay" ? 2 : 1} maxLength={max} value={day[key] ?? ""} onChange={(event) => onChange({ ...day, [key]: key === "arrival" && !event.target.value ? undefined : event.target.value })} className={field} />
        </label>
      ))}
      {visits ? (
        <>
          {visits.map((visit, index) => (
            <fieldset key={index} className="space-y-3 rounded-sm border border-line p-3">
              <legend className="px-1 text-xs font-bold text-brand">Visit {index + 1}</legend>
              <label className={label}>Place
                <input required maxLength={160} value={visit.place} onChange={(event) => updateVisit(index, { ...visit, place: event.target.value, ticketPrice: null, ticketNote: "Confirm current entry price.", sourceIds: [] })} className={field} />
              </label>
              <label className={label}>Arrive at · local time
                <input required maxLength={120} value={visit.arrival} onChange={(event) => updateVisit(index, { ...visit, arrival: event.target.value })} className={field} />
              </label>
              <p className="text-xs text-ink-3">{visit.ticketNote}</p>
              <div className="flex flex-wrap items-center gap-1">
                <button type="button" className="travel-icon-button" aria-label={`Move visit ${index + 1} earlier`} disabled={index === 0} onClick={() => move(index, index - 1)}><ArrowUp size={16} aria-hidden="true" /></button>
                <button type="button" className="travel-icon-button" aria-label={`Move visit ${index + 1} later`} disabled={index === visits.length - 1} onClick={() => move(index, index + 1)}><ArrowDown size={16} aria-hidden="true" /></button>
                <button type="button" className="travel-icon-button" aria-label={`Remove visit ${index + 1}`} disabled={visits.length <= 1} onClick={() => onChange({ ...day, visits: visits.filter((_, i) => i !== index) })}><Trash2 size={16} aria-hidden="true" /></button>
              </div>
              {targets.length > 0 && visits.length > 1 && (
                <select aria-label={`Move visit ${index + 1} to another day`} className={field} value="" disabled={!visit.place.trim() || !visit.arrival.trim()} onChange={(event) => onMove(index, Number(event.target.value))}>
                  <option value="" disabled>Move to another day</option>
                  {targets.map((target) => <option key={target.index} value={target.index}>{target.label}</option>)}
                </select>
              )}
            </fieldset>
          ))}
          <button type="button" disabled={visits.length >= 6} className="travel-button-outline disabled:opacity-50" onClick={() => onChange({ ...day, visits: [...visits, { place: "", arrival: "", ticketPrice: null, ticketNote: "Confirm current entry price.", sourceIds: [] }] })}><Plus size={16} aria-hidden="true" /> Add a visit</button>
        </>
      ) : (["morning", "afternoon", "evening"] as const).map((key) => (
        <label key={key} className={`${label} capitalize`}>{key}
          <textarea required maxLength={1500} rows={3} value={day[key]} onChange={(event) => onChange({ ...day, [key]: event.target.value })} className={field} />
        </label>
      ))}
    </>
  );
}
