import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getRequestContext } from "@/lib/supabase/request-context";
import TripPlanner from "@/components/trip-planner";
import TripItineraryView from "@/components/trip-itinerary";
import type { Trip } from "@/types";
export const maxDuration=120;
export default async function TripPage({params}:{params:Promise<{id:string}>}) {
 const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))notFound();const {supabase,user}=await getRequestContext();if(!user)redirect("/login");
 const {data,error}=await supabase.from("trips").select("*").eq("id",id).eq("user_id",user.id).maybeSingle();if(error)throw new Error("Couldn’t load this trip.");if(!data)notFound();const trip=data as Trip;
 return <main className="mx-auto max-w-3xl px-6 py-10"><Link href="/trips" className="text-sm font-semibold text-brand">← All journeys</Link><div className="my-8 flex justify-end"><TripPlanner trip={trip}/></div>{trip.itinerary&&trip.planner_preferences?<TripItineraryView plan={trip.itinerary} preferences={trip.planner_preferences}/>:<h1 className="font-display text-4xl">{trip.name}</h1>}</main>;
}
