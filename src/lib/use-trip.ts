"use client";

import { useEffect, useRef, useState } from "react";
import { canEditTrip, repo } from "@/lib/data";
import type { Trip } from "@/lib/types";

/** undefined = กำลังโหลด, null = ไม่พบ */
export function useTrip(id: string, username: string) {
  const [trip, setTrip] = useState<Trip | null | undefined>(undefined);
  const [error, setError] = useState("");
  const latest = useRef<Trip | null>(null);
  const pending = useRef(0);
  const queue = useRef<Promise<void>>(Promise.resolve());

  function show(t: Trip | null) {
    latest.current = t;
    setTrip(t);
  }

  useEffect(() => {
    // โหลดใหม่เมื่อกลับมาที่หน้าจอ จะได้เห็นสิ่งที่เพื่อนแก้
    const load = () =>
      repo.getTrip(id).then(
        (t) => { if (!pending.current) { show(t); setError(""); } },
        () => setError("โหลดข้อมูลไม่สำเร็จ ลองรีเฟรชหน้า"),
      );
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [id]);

  function update(change: (t: Trip) => Trip) {
    if (!latest.current) return;
    show(change(latest.current));
    pending.current++;
    // บันทึกทีละรายการตามลำดับที่กด
    queue.current = queue.current.then(async () => {
      try {
        const saved = await repo.updateTrip(id, change, username);
        if (--pending.current === 0) show(saved);
        setError("");
      } catch {
        pending.current--;
        setError("บันทึกไม่สำเร็จ");
        show(await repo.getTrip(id).catch(() => latest.current));
      }
    });
  }

  return { trip, update, error, canEdit: !!trip && canEditTrip(trip, username) };
}
