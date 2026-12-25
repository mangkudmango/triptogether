"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { CategoryLegend, CategorySelect, CategoryTag } from "@/components/category";
import { DeleteDay } from "@/components/delete-day";
import { Header, TripScreen } from "@/components/trip-screen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CATEGORIES, categoryOf } from "@/lib/category";
import { price, thb } from "@/lib/format";
import { dayCost, isApproved, newId, removeDay, withBookingItems } from "@/lib/trip";
import type { Activity, Category, DayPlan } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function Page() {
  const { day: dayParam } = useParams<{ day: string }>();
  const index = Number(dayParam) - 1;
  const router = useRouter();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  return (
    <TripScreen>
      {({ trip, update, canEdit, username }) => {
        const day = trip.days[index];
        if (!day) return <Header title="ไม่พบวันนี้" back={`/trips/${trip.id}`} />;
        // แก้กิจกรรมแล้วต้องโหวตใหม่
        const edit = (activities: (list: Activity[]) => Activity[]) =>
          update((t) => ({ ...t, days: t.days.map((d) => (d.id === day.id ? { ...d, votes: [], activities: activities(d.activities) } : d)) }));
        const voted = day.votes.includes(username);

        function onDragEnd({ active, over }: DragEndEvent) {
          if (!over || active.id === over.id) return;
          edit((list) => {
            const times = list.map((a) => a.time); // ช่องเวลาอยู่ที่เดิม กิจกรรมสลับกัน
            const moved = arrayMove(list, list.findIndex((a) => a.id === active.id), list.findIndex((a) => a.id === over.id));
            return moved.map((a, i) => ({ ...a, time: times[i] }));
          });
        }

        return (
          <>
            <Header title={`วันที่ ${index + 1} · ${day.city}`} back={`/trips/${trip.id}`} sub={`รวมต่อคน ~${thb(dayCost(day))}`} />
            <main className="flex flex-col gap-2.5 px-5 pb-6">
              <div className="flex gap-2 overflow-x-auto">
                {trip.days.map((d, i) => (
                  <Link key={d.id} href={`/trips/${trip.id}/days/${i + 1}`} aria-current={i === index ? "page" : undefined} className={cn("rounded-full border bg-card px-3.5 py-1.5 text-xs whitespace-nowrap text-muted-foreground", i === index && "border-primary bg-primary font-semibold text-primary-foreground")}>วัน {i + 1}</Link>
                ))}
              </div>
              <CategoryLegend />
              {canEdit && <p className="text-[11px] text-muted-foreground">ลากที่จุดจับเพื่อสลับลำดับ · แก้แผนแล้วต้องโหวตใหม่</p>}
              <DndContext id="day" sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={day.activities.map((a) => a.id)} strategy={verticalListSortingStrategy}>
                  {day.activities.map((a) => <Row key={a.id} activity={a} href={`/trips/${trip.id}/places/${a.id}`} canEdit={canEdit} remove={() => edit((list) => list.filter((x) => x.id !== a.id))} />)}
                </SortableContext>
              </DndContext>
              {canEdit && <AddActivity key={day.id} day={day} add={(a) => edit((list) => [...list, a].sort((x, y) => x.time.localeCompare(y.time)))} />}
              <Button asChild variant="secondary"><Link href={`/trips/${trip.id}/map?day=${index + 1}`}>ดูเส้นทางบนแผนที่</Link></Button>
              {canEdit && day.activities.length > 0 && (
                <Button variant={voted ? "outline" : "default"} onClick={() => update((t) => withBookingItems({ ...t, days: t.days.map((d) => (d.id === day.id ? { ...d, votes: voted ? d.votes.filter((v) => v !== username) : [...d.votes, username] } : d)) }))}>
                  {voted ? "ยกเลิกเห็นด้วย" : "เห็นด้วยกับแผนวันนี้"}
                </Button>
              )}
              <p className="text-center text-xs text-muted-foreground">{isApproved(trip, day) ? "อนุมัติแล้ว · ทุกคนเห็นด้วย" : `เห็นด้วย ${day.votes.length}/${trip.memberUsernames.length}`}</p>
              {canEdit && trip.days.length > 1 && (
                <DeleteDay key={day.id} label={`วันที่ ${index + 1}`} onConfirm={() => { router.replace(`/trips/${trip.id}`); update((t) => removeDay(t, day.id)); }} />
              )}
            </main>
          </>
        );
      }}
    </TripScreen>
  );
}

function Row({ activity: a, href, canEdit, remove }: { activity: Activity; href: string; canEdit: boolean; remove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: a.id, disabled: !canEdit });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={cn("flex gap-2", isDragging && "relative z-10 opacity-80")}>
      <div className="w-11 pt-3 text-xs text-muted-foreground">{a.time}</div>
      <Card className="flex min-w-0 flex-1 items-center border-l-[6px]" style={{ borderLeftColor: CATEGORIES[categoryOf(a)].color }}>
        {canEdit && <button {...attributes} {...listeners} aria-label={`ลากย้าย ${a.title}`} className="touch-none self-stretch px-2 text-muted-foreground"><GripVertical className="size-4" /></button>}
        <Link href={href} className="min-w-0 flex-1 py-2.5 pl-1">
          <CategoryTag activity={a} />
          <div className="text-sm font-semibold">{a.title}</div>
          <div className="text-xs text-muted-foreground">{[a.note, price(a.price)].filter(Boolean).join(" · ")}</div>
        </Link>
        {canEdit && <button onClick={remove} aria-label={`ลบ ${a.title}`} className="self-stretch px-3 text-muted-foreground"><Trash2 className="size-4" /></button>}
      </Card>
    </div>
  );
}

function AddActivity({ day, add }: { day: DayPlan; add: (a: Activity) => void }) {
  const [time, setTime] = useState("10:00");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("sight");
  return (
    <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; add({ id: newId(), category, time, title: title.trim(), price: null, mapsQuery: `${title.trim()} ${day.city}` }); setTitle(""); }}>
      <Input aria-label="เวลา" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-28" />
      <CategorySelect value={category} onChange={setCategory} />
      <Input aria-label="กิจกรรมใหม่" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="+ เพิ่มกิจกรรม" className="min-w-0 flex-1 basis-48" />
      <Button type="submit" variant="dashed">เพิ่ม</Button>
    </form>
  );
}
