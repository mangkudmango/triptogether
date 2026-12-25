"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { Phone } from "lucide-react";
import { CategorySelect } from "@/components/category";
import { MapView } from "@/components/map-view";
import { Header, TripScreen } from "@/components/trip-screen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { categoryOf } from "@/lib/category";
import { price } from "@/lib/format";
import { HOURS_WARNING, mapsUrl } from "@/lib/trip";
import type { Activity } from "@/lib/types";

export default function Page() {
  const { placeId } = useParams<{ placeId: string }>();
  return (
    <TripScreen>
      {({ trip, update, canEdit }) => {
        const dayIndex = trip.days.findIndex((d) => d.activities.some((a) => a.id === placeId));
        const a = trip.days[dayIndex]?.activities.find((x) => x.id === placeId);
        if (!a) return <Header title="ไม่พบสถานที่" back={`/trips/${trip.id}`} />;
        const save = (patch: Partial<Activity>) =>
          update((t) => ({ ...t, days: t.days.map((d) => ({ ...d, activities: d.activities.map((x) => (x.id === a.id ? { ...x, ...patch } : x)) })) }));
        return (
          <>
            <Header title={a.title} back={`/trips/${trip.id}/days/${dayIndex + 1}`} sub={`วันที่ ${dayIndex + 1} · ${a.time} · ${trip.days[dayIndex].city}`} />
            <main className="flex flex-col gap-3 px-5 pb-6">
              {a.lat !== undefined && <MapView points={[a]} className="h-44 rounded-2xl" />}
              <Card className="divide-y px-4 text-sm [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:py-3">
                <div><span className="text-muted-foreground">เวลาเปิด</span><span>{a.hours ?? "ยังไม่มีข้อมูล"}</span></div>
                <div><span className="text-muted-foreground">ที่อยู่</span><span className="text-right">{a.address ?? "ดูใน Google Maps"}</span></div>
                <div><span className="text-muted-foreground">เบอร์โทร</span><span>{a.phone ?? "ยังไม่มีข้อมูล"}</span></div>
                <div><span className="text-muted-foreground">ค่าใช้จ่าย/คน</span><span className="font-bold">{price(a.price)}</span></div>
              </Card>
              <p className="rounded-xl bg-[#fff2e8] p-3 text-xs text-destructive">{HOURS_WARNING}</p>
              <div className="flex gap-2">
                {a.phone && <Button asChild className="flex-1"><a href={`tel:${a.phone}`}><Phone />โทร</a></Button>}
                <Button asChild variant="secondary" className="flex-1"><a href={mapsUrl(a)} target="_blank" rel="noreferrer">Google Maps</a></Button>
              </div>
              {canEdit && <Editor key={a.id} activity={a} save={save} />}
            </main>
          </>
        );
      }}
    </TripScreen>
  );
}

function Editor({ activity, save }: { activity: Activity; save: (p: Partial<Activity>) => void }) {
  const [phone, setPhone] = useState(activity.phone ?? "");
  const [hours, setHours] = useState(activity.hours ?? "");
  const [baht, setBaht] = useState(activity.price?.thbEstimate.toString() ?? "");
  const [saved, setSaved] = useState(false);
  return (
    <form onChange={() => setSaved(false)} onSubmit={(e) => {
      e.preventDefault();
      const n = Number(baht);
      const changed = baht !== (activity.price?.thbEstimate.toString() ?? "");
      save({ phone: phone.trim() || undefined, hours: hours.trim() || undefined, ...(changed && { price: baht === "" ? null : { amount: n, currency: "THB", thbEstimate: n } }) });
      setSaved(true);
    }}>
      <Card className="flex flex-col gap-2 p-4">
        <h2 className="text-sm font-bold">แก้ข้อมูลเอง</h2>
        <CategorySelect value={categoryOf(activity)} onChange={(category) => save({ category })} />
        <Input aria-label="เวลาเปิด-ปิด" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="เวลาเปิด-ปิด" />
        <Input aria-label="เบอร์โทร" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="เบอร์โทร" />
        <Input aria-label="ราคาต่อคน (บาท)" type="number" min="0" value={baht} onChange={(e) => setBaht(e.target.value)} placeholder="ราคาต่อคน (บาท)" />
        <Button type="submit" variant="secondary">{saved ? "บันทึกแล้ว" : "บันทึก"}</Button>
      </Card>
    </form>
  );
}
