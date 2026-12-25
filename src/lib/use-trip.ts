"use client";

import { useEffect, useRef, useState } from "react";
import { canEditTrip, repo } from "@/lib/data";
import type { Trip } from "@/lib/types";

/** undefined = กำลังโหลด, null = ไม่พบ */
export function useTrip(id: string, username: string) {
  const [trip, setTrip] = useState<Trip | null | undefined>(undefined);
  const [error, setError] = useState("");
  const latest = useRef<Trip | null>(null);

  useEffect(() => {
    repo.getTrip(id).then((t) => {
      latest.current = t;
      setTrip(t);
    });
  }, [id]);

  async function update(change: (t: Trip) => Trip) {
    if (!latest.current) return;
    const next = change(latest.current);
    latest.current = next;
    setTrip(next);
    try {
      await repo.saveTrip(next, username);
      setError("");
    } catch {
      setError("บันทึกไม่สำเร็จ");
    }
  }

  return { trip, update, error, canEdit: !!trip && canEditTrip(trip, username) };
}
