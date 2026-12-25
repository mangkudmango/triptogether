"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/bottom-nav";
import { RequireUser } from "@/components/require-user";
import { TripCard } from "@/components/trip-card";
import { Button } from "@/components/ui/button";
import { repo } from "@/lib/data";
import type { Trip } from "@/lib/types";

export default function HomePage() {
  return <RequireUser>{(username) => <Home key={username} username={username} />}</RequireUser>;
}

function Home({ username }: { username: string }) {
  const [trips, setTrips] = useState<Trip[] | null>(null);

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    repo.listTrips(username).then(setTrips, () => setFailed(true));
  }, [username]);

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-7 pb-4">
        <div>
          <p className="text-sm text-muted-foreground">สวัสดี, {username}</p>
          <h1 className="text-2xl font-extrabold">ทริปของฉัน</h1>
        </div>
        <Link href="/settings" aria-label="ตั้งค่าบัญชี" className="flex size-11 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
          {username[0].toUpperCase()}
        </Link>
      </header>
      <main className="flex flex-1 flex-col gap-3.5 px-5 pb-5">
        {trips === null && <p className="text-sm text-muted-foreground">{failed ? "โหลดทริปไม่สำเร็จ ลองรีเฟรชหน้า" : "กำลังโหลด…"}</p>}
        {trips?.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">ยังไม่มีทริป เริ่มสร้างทริปแรกกันเลย</p>}
        {trips?.map((trip, i) => <TripCard key={trip.id} trip={trip} tone={i % 3} />)}
        <Button asChild variant="dashed"><Link href="/trips/new">+ สร้างทริปใหม่</Link></Button>
      </main>
      <BottomNav />
    </>
  );
}
