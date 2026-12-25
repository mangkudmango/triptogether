"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BottomNav } from "@/components/bottom-nav";
import { RequireUser } from "@/components/require-user";
import { Header } from "@/components/trip-screen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { repo } from "@/lib/data";
import { DEMO_NAMES, demoTrips } from "@/lib/data/demo-trips";
import { signOut } from "@/lib/session";
import { applyTheme, savedTheme, THEMES, type ThemeName } from "@/lib/theme";
import type { Trip } from "@/lib/types";

export default function Page() {
  return <RequireUser>{(u) => <Settings username={u} />}</RequireUser>;
}

function Settings({ username }: { username: string }) {
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [theme, setTheme] = useState<ThemeName>(savedTheme);
  useEffect(() => { repo.listTrips(username).then(setTrips); }, [username]);
  const [demo, setDemo] = useState<"idle" | "busy" | "failed">("idle");
  const hasDemo = trips.some((t) => DEMO_NAMES.includes(t.name));
  async function addDemo() {
    setDemo("busy");
    try {
      for (const trip of demoTrips(username)) await repo.createTrip(trip, username);
      router.push("/");
    } catch {
      setDemo("failed");
    }
  }
  const friends = [...new Set(trips.flatMap((t) => t.memberUsernames))].filter((m) => m !== username);
  return (
    <>
      <div className="flex-1">
        <Header title="ตั้งค่า" />
        <main className="flex flex-col gap-4 px-5 pb-6">
          <Card className="flex items-center gap-4 p-4">
            <div className="flex size-13 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">{username[0].toUpperCase()}</div>
            <div><div className="font-bold">{username}</div><div className="text-xs text-muted-foreground">{trips.length} ทริป · {friends.length} เพื่อนร่วมเดินทาง</div></div>
          </Card>
          <Card className="divide-y px-4 text-sm [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:py-3.5">
            <div><span>เพื่อน</span><span className="text-right text-muted-foreground">{friends.join(", ") || "ยังไม่มี"}</span></div>
            <div><span>สกุลเงิน</span><span className="text-muted-foreground">ท้องถิ่น + บาท (฿)</span></div>
            <div><span>ภาษา</span><span className="text-muted-foreground">ไทย</span></div>
            <div><span>ชุดสีของแอป</span><span className="flex gap-3">
              {(Object.keys(THEMES) as ThemeName[]).map((name) => (
                <button key={name} aria-label={`สี ${name}`} aria-pressed={theme === name} onClick={() => { applyTheme(name); setTheme(name); }} className="size-6 rounded-full aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2" style={{ background: THEMES[name] }} />
              ))}
            </span></div>
          </Card>
          <Button variant="secondary" disabled={hasDemo || demo === "busy"} onClick={addDemo}>{hasDemo ? "มีทริปตัวอย่างพรีเซนต์แล้ว" : demo === "busy" ? "กำลังเพิ่ม…" : "เพิ่มทริปตัวอย่างสำหรับพรีเซนต์ (3 ทริป)"}</Button>
          {demo === "failed" && <p role="alert" className="text-sm text-destructive">เพิ่มไม่สำเร็จ รีเฟรชแล้วลองอีกครั้ง</p>}
          <Button variant="outline" className="text-destructive" onClick={async () => { await signOut(); router.replace("/login"); }}>ออกจากระบบ</Button>
        </main>
      </div>
      <BottomNav />
    </>
  );
}
