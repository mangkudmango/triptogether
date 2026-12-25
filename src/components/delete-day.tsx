"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** กดครั้งแรกเพื่อถามยืนยัน กันลบพลาด */
export function DeleteDay({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button variant="outline" className="text-destructive" onClick={() => setAsking(true)}><Trash2 />ลบ{label}</Button>;
  return (
    <div className="rounded-2xl border border-destructive bg-card p-3 text-center text-sm">
      <p>ลบ{label}และกิจกรรมทั้งหมดในวันนั้น?</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={() => setAsking(false)}>ยกเลิก</Button>
        <Button size="sm" className="bg-destructive hover:bg-destructive/90" onClick={onConfirm}>ยืนยันลบ</Button>
      </div>
    </div>
  );
}
