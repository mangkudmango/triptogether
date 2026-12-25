import Link from "next/link";
import { Card } from "@/components/ui/card";
import { thb, tripDateRange, tripDays } from "@/lib/format";
import { budgetTotal } from "@/lib/trip";
import type { Trip } from "@/lib/types";
import { cn } from "@/lib/utils";

const tones = ["bg-[#8b72f8] text-white", "bg-[#ffe0ef] text-[#a3155b]", "bg-[#e9e3ff] text-[#4c2fc4]"]; // ม่วง · ชมพูพาสเทล · ม่วงพาสเทล
const avatars = ["bg-[#7c5cfc]", "bg-[#7a62d6]", "bg-[#8d7fbb]"];

export function TripCard({ trip, tone }: { trip: Trip; tone: number }) {
  const budget = budgetTotal(trip);
  const days = tripDays(trip);
  const extra = trip.memberUsernames.length - 3;
  const summary = [budget !== null && thb(budget), days ? `${days} วัน` : "ยังไม่กำหนดวัน"].filter(Boolean).join(" · ");

  return (
    <Link href={`/trips/${trip.id}`} className="rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Card>
        <div className={cn("px-4 pt-4 pb-3.5", tones[tone])}>
          <p className="text-xs font-semibold">{trip.destination} · {tripDateRange(trip)}</p>
          <h2 className="mt-0.5 text-[19px] font-bold">{trip.name}</h2>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <ul className="flex pl-1.5" aria-label={`สมาชิก ${trip.memberUsernames.join(", ")}`}>
            {trip.memberUsernames.slice(0, 3).map((name, i) => (
              <li key={name} className={cn("-ml-1.5 flex size-6 items-center justify-center rounded-full border-2 border-card text-[10px] font-semibold text-white", avatars[i])}>
                {name[0].toUpperCase()}
              </li>
            ))}
            {extra > 0 && <li className="-ml-1.5 flex size-6 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] font-semibold">+{extra}</li>}
          </ul>
          <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-secondary-foreground">{summary}</span>
        </div>
      </Card>
    </Link>
  );
}
