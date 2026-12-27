import type { PlanDay, TripDraft } from "./trip-planning";

export type SampleStop = {
  id: string;
  title: string;
  time: string;
  note: string;
  cost: number | null;
  locked?: boolean;
};

export type SampleDay = {
  id: string;
  area: string;
  title: string;
  stay: string;
  stops: SampleStop[];
};

export const sampleTripPath = "/explore/jibhi-shoja";
export const sampleStudioPath = `${sampleTripPath}/studio`;

export const sampleTrip = {
  travellers: 2,
  budget: 16000,
  costs: [
    { label: "Transport", amount: 5200 },
    { label: "Accommodation", amount: 5100 },
    { label: "Food", amount: 2700 },
    { label: "Entry tickets & buffer", amount: 0 },
  ],
  days: [
    {
      id: "jibhi", area: "Aut → Jibhi", title: "Ease into the valley", stay: "Jibhi village · guesthouse or homestay",
      stops: [
        { id: "aut-bus", title: "Meet your cab at Aut", time: "08:30", note: "Start after the overnight bus from Delhi. Leave room for the transfer.", cost: null },
        { id: "jibhi-check-in", title: "Drop your bags in Jibhi", time: "11:00", note: "Check in when the room is ready and take the rest of the morning slowly.", cost: null },
        { id: "jibhi-waterfall", title: "Walk to Jibhi Waterfall", time: "15:30", note: "Keep the walk flexible after the overnight journey. Confirm any entry fee locally.", cost: null },
      ],
    },
    {
      id: "jalori", area: "Shoja → Jalori Pass", title: "Follow the forest to the lake", stay: "Back in Jibhi · same guesthouse",
      stops: [
        { id: "shoja", title: "Stop for tea in Shoja", time: "09:00", note: "A short stop on the way up from Jibhi.", cost: null },
        { id: "jalori-pass", title: "Arrive at Jalori Pass", time: "10:00", note: "Leave a buffer for the mountain road and check conditions locally.", cost: null },
        { id: "lake", title: "Walk to Serolsar Lake", time: "10:30", note: "Keep the rest of the afternoon open for the walk back. Confirm any entry fee locally.", cost: null },
      ],
    },
    {
      id: "tirthan", area: "Tirthan Valley", title: "A day by the river", stay: "Back in Jibhi · same guesthouse",
      stops: [
        { id: "gushaini", title: "Arrive in Gushaini", time: "10:00", note: "Use the village as the starting point for a slower day in the valley.", cost: null },
        { id: "riverside", title: "Leave time by the Tirthan", time: "13:00", note: "Keep the afternoon open for a walk and an unhurried return.", cost: null },
      ],
    },
    {
      id: "return", area: "Jibhi → Aut", title: "Take the long way home", stay: "Overnight bus to Delhi",
      stops: [
        { id: "jibhi-breakfast", title: "One last morning in Jibhi", time: "09:30", note: "Check out and leave time to pick up your bags.", cost: null },
        { id: "aut-return", title: "Reach Aut for the return bus", time: "16:00", note: "Work back from your booked departure and leave a transfer buffer.", cost: null },
      ],
    },
  ] satisfies SampleDay[],
};

const sampleMoney = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatSampleMoney(amount: number) {
  return sampleMoney.format(amount);
}

export const travelPhotos = {
  jalori: {
    src: "/travel/jalori-pass.jpg",
    alt: "Layers of Himalayan hills framed by dark forest below Jalori Pass",
    title: "View from Jalori Pass",
    author: "Manish57335",
    source: "https://commons.wikimedia.org/wiki/File:GHNP_view_from_Jalori_pass.jpg",
    license: "4.0",
  },
  lake: {
    src: "/travel/serolsar-lake.jpg",
    alt: "Serolsar Lake with wooded hills on the far shore",
    title: "Serolsar Lake",
    author: "Skp098",
    source: "https://commons.wikimedia.org/wiki/File:Serolsar_Lake,_Jalori_Pass.jpg",
    license: "4.0",
  },
  ridge: {
    src: "/travel/raghupur-garh.jpg",
    alt: "A grassy ridge leading up towards the ruins of Raghupur Garh",
    title: "Raghupur Garh",
    author: "Nathan Pratyksh Khanna",
    source: "https://commons.wikimedia.org/wiki/File:Climbing_the_ruins_of_Raghupur_Garh.jpg",
    license: "3.0",
  },
};

const stopClock = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" });
export function formatStopTime(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return stopClock.format(new Date(Date.UTC(2026, 0, 1, hour, minute))).toUpperCase();
}

export function samplePlanDays(days: SampleDay[]): PlanDay[] {
  return days.map((day) => {
    const visits = day.stops.map((stop) => ({
      place: stop.title,
      arrival: formatStopTime(stop.time),
      ticketPrice: null,
      ticketNote: (stop.note || "Confirm any entry fee locally.").slice(0, 500),
      sourceIds: [],
    }));
    if (visits.length === 0) {
      visits.push({ place: "Free time", arrival: "Flexible", ticketPrice: null, ticketNote: "No stops scheduled.", sourceIds: [] });
    }
    return {
      title: day.title,
      location: day.area,
      arrival: visits[0].arrival,
      stay: day.stay,
      morning: "",
      afternoon: "",
      evening: "",
      alternative: "",
      travel: "",
      sourceIds: [],
      visits,
    };
  });
}

export const sampleTripDraft: TripDraft = {
  id: "jibhi-shoja-sample",
  preferences: {
    destinations: "Jibhi & Shoja",
    origin: "Delhi",
    startDate: "",
    endDate: "",
    month: "",
    days: sampleTrip.days.length,
    travellers: sampleTrip.travellers,
    budget: sampleTrip.budget,
    budgetBasis: "total",
    transport: ["Bus", "Car"],
    stayPreference: "Budget hotel",
    pace: "relaxed",
    interests: ["Nature", "Photography"],
    notes: "Use a bus from Delhi and a local cab from Aut.",
  },
  itinerary: {
    title: "Delhi to Jibhi & Shoja",
    summary: "Four days in the valley with Jibhi as your base, an outing to Jalori Pass, and time by the Tirthan River.",
    route: "Delhi → Aut → Jibhi → Shoja & Jalori Pass → Tirthan Valley → Aut → Delhi",
    tips: [],
    costs: sampleTrip.costs,
    days: samplePlanDays(sampleTrip.days),
    sources: [],
    researchedAt: "",
    research: "",
    searchSuggestions: [],
  },
};
