import Link from "next/link";
import { redirect } from "next/navigation";
import TripPlanner from "@/components/trip-planner";
import { getRequestContext } from "@/lib/supabase/request-context";
import type { Trip } from "@/types";
export const maxDuration = 120;
export default async function Trips() {
    if (
        !process.env.NEXT_PUBLIC_SUPABASE_URL ||
        !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )
        redirect("/login");
    const { supabase, user } = await getRequestContext();
    if (!user) redirect("/login");
    const { data, error } = await supabase
        .from("trips")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
    if (error) throw new Error("Couldn’t load your trips.");
    return (
        <main className="mx-auto max-w-6xl px-6 py-12">
            <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-brand">
                        A world of possibilities
                    </p>
                    <h1 className="mt-3 font-display text-5xl">Your journeys</h1>
                </div>
                <TripPlanner />
            </div>
            {!data?.length ? (
                <div className="mt-12 rounded-3xl border border-dashed border-line p-12 text-center">
                    <h2 className="font-display text-3xl">Your next trip starts here.</h2>
                    <p className="mt-4 text-ink-2">
                        Choose Plan with AI to put your first journey on the map.
                    </p>
                </div>
            ) : (
                <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {(data as Trip[]).map((trip) => (
                        <Link
                            href={`/trips/${trip.id}`}
                            key={trip.id}
                            className="rounded-3xl border border-line bg-white p-6 transition hover:border-brand"
                        >
                            <p className="text-xs font-semibold text-brand">
                                {trip.start_date || "Dates flexible"}
                            </p>
                            <h2 className="mt-4 font-display text-2xl">{trip.name}</h2>
                            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-2">
                                {trip.itinerary?.summary}
                            </p>
                            <p className="mt-6 text-sm font-semibold text-brand">
                                Open itinerary ↗
                            </p>
                        </Link>
                    ))}
                </div>
            )}
        </main>
    );
}
