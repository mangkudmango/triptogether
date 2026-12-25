"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { repo } from "@/lib/data";

/** กดครั้งแรกเพื่อถามยืนยัน กันลบพลาด */
export function DeleteTrip({ id, name, username }: { id: string; name: string; username: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "asking" | "busy" | "failed">("idle");
  if (state === "idle") return <Button variant="outline" className="text-destructive" onClick={() => setState("asking")}><Trash2 />ลบทริปนี้</Button>;
  async function remove() {
    setState("busy");
    try {
      await repo.deleteTrip(id, username);
      router.replace("/");
    } catch {
      setState("failed");
    }
  }
  return (
    <div className="rounded-2xl border border-destructive bg-card p-3 text-center text-sm">
      <p>ลบ “{name}” ทั้งทริป? เพื่อนในทริปจะไม่เห็นด้วย และกู้คืนไม่ได้</p>
      {state === "failed" && <p role="alert" className="mt-1 text-xs text-destructive">ลบไม่สำเร็จ ลองอีกครั้ง</p>}
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={() => setState("idle")}>ยกเลิก</Button>
        <Button size="sm" disabled={state === "busy"} className="bg-destructive hover:bg-destructive/90" onClick={remove}>ยืนยันลบ</Button>
      </div>
    </div>
  );
}
