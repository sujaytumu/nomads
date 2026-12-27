import { seasonOf } from "./packingPlan";

export type TipInput = {
  interest?: string | null;
  travelMode?: string | null;
  groupSize?: number | null;
  pickupRequired?: boolean | null;
  tripDate?: string | null;
};

export type Tip = { icon: string; text: string };

const BY_INTEREST: Record<string, Tip[]> = {
  CULTURE: [
    { icon: "🛕", text: "Cover shoulders and knees at temples. Shoes come off at the entrance, so keep a bag for them." },
    { icon: "📷", text: "Ask before photographing people, and check if photos are allowed inside shrines." },
  ],
  FOOD: [
    { icon: "🍛", text: "Pick busy stalls with fast turnover, and stick to bottled or filtered water." },
    { icon: "💵", text: "Many small stalls take only cash or UPI. Keep small notes handy." },
  ],
  NATURE: [
    { icon: "🥾", text: "Start early, carry your own water, and take your waste back with you." },
    { icon: "📶", text: "Network can drop at viewpoints. Save the map and this itinerary offline." },
  ],
  ADVENTURE: [
    { icon: "⛑️", text: "Use the operator's safety gear, and listen to the briefing even if you have done it before." },
    { icon: "🩹", text: "Carry a basic first-aid kit and tell someone your plan and expected return time." },
  ],
  SHOPPING: [
    { icon: "🛍️", text: "Bargain politely in street markets. Compare two shops before you buy." },
    { icon: "🎒", text: "Keep your phone and wallet in a front pocket in crowded markets." },
  ],
  NIGHTLIFE: [
    { icon: "🚕", text: "Book your ride home before you go out. Share your live trip with a friend." },
    { icon: "🥤", text: "Keep an eye on your drink and stay with your group." },
  ],
  RELAXATION: [
    { icon: "🧴", text: "Slow days still burn. Use sunscreen and keep water close." },
  ],
};

/** A short list of practical tips for the trip. Same input always gives the same list. */
export function knowBeforeYouGo(input: TipInput): Tip[] {
  const tips: Tip[] = [];
  tips.push({ icon: "📱", text: "Download this itinerary and the map offline before you leave. Signal is patchy outside the city." });
  tips.push({ icon: "🪪", text: "Carry a government photo ID. Some entry counters and stays ask for it." });

  for (const t of BY_INTEREST[input.interest ?? ""] ?? []) tips.push(t);

  const season = seasonOf(input.tripDate);
  if (season === "rain") tips.push({ icon: "🌧️", text: "Roads and trails get slippery in the rains. Allow extra travel time and wear grip shoes." });
  else if (season === "hot") tips.push({ icon: "☀️", text: "Plan outdoor stops before 11 AM or after 4 PM, and drink water often." });
  else if (season === "cool") tips.push({ icon: "🧥", text: "Mornings and evenings are chilly. Layer up and keep a light jacket in the bag." });

  if (input.travelMode === "GROUP" || (input.groupSize ?? 1) > 1) {
    tips.push({ icon: "📍", text: "Agree on a meeting point and time in case someone gets separated. Share live location in the group." });
  } else {
    tips.push({ icon: "👥", text: "Travelling solo? Share your plan with someone at home and check in at each stop." });
  }
  if (input.pickupRequired) tips.push({ icon: "🚗", text: "Keep your phone charged for the pickup. The driver may call to confirm the spot." });

  return tips.slice(0, 7);
}
