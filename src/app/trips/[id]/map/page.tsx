"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CategoryLegend, CategoryTag } from "@/components/category";
import { MapView } from "@/components/map-view";
import { Header, TripScreen } from "@/components/trip-screen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CATEGORIES, categoryOf } from "@/lib/category";
import { mapsUrl, routeUrl } from "@/lib/trip";
import { cn } from "@/lib/utils";

export default function Page() {
  return <Suspense><MapPage /></Suspense>;
}

function MapPage() {
  const wanted = Number(useSearchParams().get("day")) || 1;
  return (
    <TripScreen>
      {({ trip }) => {
        const index = Math.min(Math.max(wanted, 1), trip.days.length) - 1;
        const list = trip.days[index]?.activities ?? [];
        const located = list.filter((a) => a.lat !== undefined);
        return (
          <>
            <Header title={`แผนที่ · วันที่ ${index + 1}`} back={`/trips/${trip.id}/days/${index + 1}`} />
            <main className="flex flex-col gap-3 px-5 pb-6">
              <div className="flex gap-2 overflow-x-auto">
                {trip.days.map((d, i) => <Link key={d.id} href={`/trips/${trip.id}/map?day=${i + 1}`} className={cn("rounded-full border bg-card px-3.5 py-1.5 text-xs whitespace-nowrap", i === index && "border-primary bg-primary text-primary-foreground")}>วัน {i + 1}</Link>)}
              </div>
              <CategoryLegend />
              {located.length > 0 ? <MapView points={located} className="h-80 rounded-2xl" /> : <Card className="p-4 text-sm text-muted-foreground">ยังไม่มีพิกัดของสถานที่ในวันนี้ เปิดดูใน Google Maps ได้</Card>}
              {list.length > 0 && <Button asChild variant="secondary"><a href={routeUrl(list)} target="_blank" rel="noreferrer">เปิดเส้นทางใน Google Maps</a></Button>}
              <Card className="divide-y px-4">
                {list.map((a, i) => (
                  <a key={a.id} href={mapsUrl(a)} target="_blank" rel="noreferrer" className="flex items-center gap-3 py-3 text-sm">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: CATEGORIES[categoryOf(a)].color }}>{i + 1}</span>
                    <span><span className="font-semibold">{a.title}</span><span className="block text-xs text-muted-foreground">{a.time} <CategoryTag activity={a} /></span></span>
                  </a>
                ))}
              </Card>
            </main>
          </>
        );
      }}
    </TripScreen>
  );
}
