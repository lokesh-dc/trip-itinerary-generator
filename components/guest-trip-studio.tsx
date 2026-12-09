"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import {
  ArrowDown, ArrowUp, BedDouble, BookOpen, Check, ChevronRight, Clock3, LockKeyhole,
  LockKeyholeOpen, Pencil, Plus, Trash2, Undo2, Wallet,
} from "lucide-react";
import FormModal from "@/components/form-modal";
import { guestStorageKey, itineraryExtras, putStop, readGuestDraft, type GuestDraft } from "@/lib/guest-itinerary";
import { formatSampleMoney, formatStopTime, sampleTrip, sampleTripBaseCost, suggestedStops, type SampleStop } from "@/lib/sample-trip";

const browserSubscribe = () => () => {};
const isBrowser = () => true;
const isServer = () => false;
type Editor = { stop?: SampleStop };

function newStopId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, "0")).join("");
}

export default function GuestTripStudio() {
  const ready = useSyncExternalStore(browserSubscribe, isBrowser, isServer);
  return ready ? <Studio /> : <p role="status" className="py-8 text-sm text-ink-2">Opening your itinerary…</p>;
}

function Studio() {
  const [draft, setDraft] = useState<GuestDraft>(() => {
    try {
      return readGuestDraft(window.localStorage.getItem(guestStorageKey), sampleTrip.days);
    } catch {
      return readGuestDraft(null, sampleTrip.days);
    }
  });
  const [previous, setPrevious] = useState<GuestDraft | null>(null);
  const [activeId, setActiveId] = useState(draft.days[0].id);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [canSave, setCanSave] = useState(true);
  const [status, setStatus] = useState("");

  const dayIndex = draft.days.findIndex((day) => day.id === activeId);
  const day = draft.days[dayIndex];
  const extras = itineraryExtras(draft.days);
  const total = sampleTripBaseCost + extras;
  const remaining = Math.round((sampleTrip.budget - total) * 100) / 100;

  function persist(next: GuestDraft, message: string) {
    setDraft(next);
    setStatus(message);
    try {
      window.localStorage.setItem(guestStorageKey, JSON.stringify(next));
      setCanSave(true);
    } catch {
      setCanSave(false);
    }
  }

  function apply(next: GuestDraft, message: string) {
    setPrevious(draft);
    persist(next, message);
  }

  function updateDay(stops: SampleStop[], message: string) {
    const days = draft.days.map((item) => item.id === day.id ? { ...item, stops } : item);
    apply({ ...draft, days }, message);
  }

  function reorder(stop: SampleStop, index: number, offset: number) {
    const nextIndex = index + offset;
    if (stop.locked || nextIndex < 0 || nextIndex >= day.stops.length) return;
    const stops = [...day.stops];
    [stops[index], stops[nextIndex]] = [stops[nextIndex], stops[index]];
    updateDay(stops, `${stop.title} moved to position ${nextIndex + 1}.`);
  }

  function saveStop(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = new FormData(event.currentTarget);
    const existing = editor?.stop;
    const title = String(input.get("title") ?? "").trim();
    const cost = String(input.get("cost") ?? "");
    const target = String(input.get("day") ?? day.id);
    if (!title || existing?.locked) {
      if (!title) {
        const field = event.currentTarget.elements.namedItem("title") as HTMLInputElement;
        field.setCustomValidity("Enter a name for this stop.");
        field.reportValidity();
      }
      return;
    }
    const stop = {
      id: existing?.id ?? newStopId(),
      title,
      time: String(input.get("time")),
      note: String(input.get("note") ?? "").trim(),
      cost: cost === "" ? null : Number(cost),
    };
    apply({ ...draft, days: putStop(draft.days, day.id, target, stop) }, existing ? `${title} updated.` : `${title} added.`);
    setActiveId(target);
    setEditor(null);
  }

  function addSuggestion(stop: SampleStop) {
    const added = { ...stop, id: newStopId() };
    updateDay([...day.stops, added], `${stop.title} added to Day ${dayIndex + 1}.`);
  }

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-y-2 sm:mt-7">
        <nav aria-label="Itinerary days" className="flex flex-wrap gap-2">
          {draft.days.map((item, index) => (
            <button key={item.id} type="button" aria-pressed={activeId === item.id} className="travel-chip" onClick={() => setActiveId(item.id)}>
              Day {index + 1}
            </button>
          ))}
        </nav>
        {previous && (
          <button type="button" className="travel-text-link" onClick={() => {
            persist(previous, "Last change undone.");
            setPrevious(null);
          }}>
            <Undo2 size={16} aria-hidden="true" /> Undo
          </button>
        )}
      </div>

      <div className="mt-6 grid gap-7 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10">
        <section aria-labelledby="studio-day">
          <header className="flex flex-wrap items-end justify-between gap-4 pb-5">
            <div>
              <p className="travel-eyebrow">Day {dayIndex + 1} · {day.area}</p>
              <h2 id="studio-day" className="travel-section-title mt-2">{day.title}</h2>
              <p className="travel-fact mt-3 text-sm text-ink-2"><BedDouble size={16} aria-hidden="true" /> {day.stay}</p>
            </div>
            <button type="button" className="travel-button-outline" onClick={() => setEditor({})}><Plus size={16} aria-hidden="true" /> Add a stop</button>
          </header>

          {day.stops.length === 0 ? (
            <p className="border border-dashed border-line px-4 py-6 text-ink-2">There’s time to spare. Add a stop whenever you’re ready.</p>
          ) : (
            <ol className="divide-y divide-line border-y border-line">
              {day.stops.map((stop, index) => (
                <li key={stop.id} className="grid gap-x-4 gap-y-3 py-4 sm:grid-cols-[5.8rem_minmax(0,1fr)_auto] sm:items-start sm:py-5">
                  <p className="travel-fact text-xs font-bold text-brand tabular-nums sm:pt-1">
                    <Clock3 size={15} aria-hidden="true" /> {formatStopTime(stop.time)}
                  </p>
                  <div className="min-w-0">
                    <h3 className="break-words text-base font-bold">{stop.title}</h3>
                    {stop.note && <p className="mt-1 break-words text-sm leading-relaxed text-ink-2">{stop.note}</p>}
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-ink-3">
                      {stop.cost !== null && <span className="rounded-sm bg-travel-tint px-2 py-1 font-semibold">{formatSampleMoney(stop.cost)} · group extra</span>}
                      {stop.locked && <span className="travel-fact"><LockKeyhole size={13} aria-hidden="true" /> Locked</span>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 sm:justify-end sm:gap-0">
                    <button type="button" className="travel-icon-button" title="Move earlier" aria-label={`Move ${stop.title} earlier`} disabled={stop.locked || index === 0} onClick={() => reorder(stop, index, -1)}><ArrowUp size={16} /></button>
                    <button type="button" className="travel-icon-button" title="Move later" aria-label={`Move ${stop.title} later`} disabled={stop.locked || index === day.stops.length - 1} onClick={() => reorder(stop, index, 1)}><ArrowDown size={16} /></button>
                    <button type="button" className="travel-icon-button" title="Edit stop" aria-label={`Edit ${stop.title}`} disabled={stop.locked} onClick={() => setEditor({ stop })}><Pencil size={15} /></button>
                    <button type="button" className="travel-icon-button" title={stop.locked ? "Unlock stop" : "Lock stop"} aria-label={`${stop.locked ? "Unlock" : "Lock"} ${stop.title}`} onClick={() => {
                      updateDay(day.stops.map((item) => item.id === stop.id ? { ...item, locked: !item.locked } : item), `${stop.title} ${stop.locked ? "unlocked" : "locked"}.`);
                    }}>{stop.locked ? <LockKeyholeOpen size={16} /> : <LockKeyhole size={16} />}</button>
                    <button type="button" className="travel-icon-button" title="Remove stop" aria-label={`Remove ${stop.title}`} disabled={stop.locked} onClick={() => {
                      updateDay(day.stops.filter((item) => item.id !== stop.id), `${stop.title} removed.`);
                    }}><Trash2 size={16} /></button>
                  </div>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-4 flex flex-wrap items-start gap-2 text-sm text-ink-2">
            {canSave ? <><Check size={16} className="mt-0.5 text-brand" aria-hidden="true" /> Draft saved in this browser as you work.</>
              : <p role="alert">This browser couldn’t save the draft. Keep this tab open to retain your changes.</p>}
          </div>
          <span className="sr-only" role="status">{status}</span>
        </section>

        <aside className="space-y-4">
          <section className="travel-studio-panel bg-travel-tint">
            <h2 className="travel-fact font-semibold"><Wallet size={17} aria-hidden="true" /> Group estimate</h2>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <output aria-label="Group estimate" className="font-display text-4xl leading-tight tracking-[-.045em]">{formatSampleMoney(total)}</output>
              <span className="text-sm text-ink-2">of {formatSampleMoney(sampleTrip.budget)}</span>
            </p>
            <p className={`mt-1 text-sm font-bold ${remaining < 0 ? "text-red-800" : "text-brand"}`}>
              {formatSampleMoney(Math.abs(remaining))} {remaining < 0 ? "over budget" : "left in budget"}
            </p>
            <progress className="travel-budget-meter mt-3 w-full" aria-label="Share of trip budget used" value={Math.min(total, sampleTrip.budget)} max={sampleTrip.budget} />
            <details className="mt-3 text-sm text-ink-2">
              <summary className="cursor-pointer font-semibold">Sample costs · {sampleTrip.travellers} travellers</summary>
              <dl className="mt-3 space-y-2">
                {[...sampleTrip.costs, { label: "Extras on your itinerary", amount: extras }].map((cost) => (
                  <div key={cost.label} className="flex justify-between gap-3"><dt>{cost.label}</dt><dd>{formatSampleMoney(cost.amount)}</dd></div>
                ))}
              </dl>
              <p className="mt-3 text-xs leading-relaxed">Illustrative group estimates. Stops with no extra cost entered are excluded from the total.</p>
            </details>
          </section>
          <section className="travel-studio-panel">
            <h2 className="font-display text-2xl tracking-[-.04em]">Room for a detour</h2>
            <ul className="mt-2 divide-y divide-line">
              {suggestedStops.filter((stop) => stop.id === "open-hour" || day.id === "jalori").map((stop) => (
                <li key={stop.id} className="py-1">
                  <button type="button" className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-semibold text-brand hover:underline" onClick={() => addSuggestion(stop)}>
                    <span>{stop.title}{stop.cost !== null && <span className="block text-xs font-normal text-ink-2">+{formatSampleMoney(stop.cost)} group estimate</span>}</span>
                    <Plus size={17} className="shrink-0" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section className="travel-studio-panel">
            <p className="travel-eyebrow">Travel style preview</p>
            <h2 className="travel-fact mt-1 font-display text-2xl tracking-[-.04em]"><BookOpen size={18} aria-hidden="true" /> Your next trip</h2>
            <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                className="size-4 shrink-0 accent-brand"
                checked={draft.slowMornings}
                onChange={(event) => apply({ ...draft, slowMornings: event.target.checked }, event.target.checked ? "Slow mornings remembered." : "Slow mornings preference removed.")}
              />
              Remember slow mornings
            </label>
            <p className="mt-1 text-[.7rem] font-semibold tracking-[.1em] text-ink-3 uppercase">Sample next trip · Tirthan Valley</p>
            <p aria-live="polite" className="mt-2 flex gap-2 text-sm leading-relaxed text-ink-2">
              <ChevronRight size={16} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
              {draft.slowMornings ? "Start the riverside walk at 10:30 AM, since you prefer a slow morning." : "Start the riverside walk at 9:00 AM."}
            </p>
          </section>
        </aside>
      </div>

      <FormModal
        open={editor !== null}
        title={editor?.stop ? "Edit stop" : "Add a stop"}
        onClose={() => setEditor(null)}
        footer={<div className="flex justify-end gap-4"><button type="button" className="travel-text-link" onClick={() => setEditor(null)}>Cancel</button><button form="guest-stop" type="submit" className="travel-button">Save stop</button></div>}
      >
        {editor && (
          <form id="guest-stop" className="space-y-4" onSubmit={saveStop}>
            <label className="travel-field-label">
              Stop name
              <input autoFocus className="travel-field" name="title" required maxLength={120} defaultValue={editor.stop?.title} placeholder="e.g. Walk through Shoja" onInput={(event) => event.currentTarget.setCustomValidity("")} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="travel-field-label">Day<select className="travel-field" name="day" defaultValue={day.id}>{draft.days.map((item, index) => <option value={item.id} key={item.id}>Day {index + 1}</option>)}</select></label>
              <label className="travel-field-label">Arrival time<input className="travel-field" name="time" type="time" required defaultValue={editor.stop?.time ?? "12:00"} /></label>
            </div>
            <label className="travel-field-label">Notes<textarea className="travel-field" name="note" rows={3} maxLength={350} defaultValue={editor.stop?.note} placeholder="What would you like to keep in mind?" /></label>
            <label className="travel-field-label">
              Extra group cost (₹) · optional
              <input className="travel-field" name="cost" type="number" min="0" max="1000000" step="0.01" inputMode="decimal" defaultValue={editor.stop?.cost ?? ""} placeholder="e.g. 600" />
            </label>
          </form>
        )}
      </FormModal>
    </>
  );
}
