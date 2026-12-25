"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { BottomNav } from "@/components/bottom-nav";
import { RequireUser } from "@/components/require-user";
import { useTrip } from "@/lib/use-trip";
import type { Trip } from "@/lib/types";

export function Header({ title, back, sub }: { title: string; back?: string; sub?: string }) {
  return (
    <header className="flex items-center gap-3 px-5 pt-6 pb-3">
      {back && <Link href={back} aria-label="ย้อนกลับ" className="-ml-2 flex size-10 items-center justify-center"><ChevronLeft className="size-6" /></Link>}
      <div>
        <h1 className="text-xl font-extrabold">{title}</h1>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
    </header>
  );
}

type Ctx = ReturnType<typeof useTrip> & { trip: Trip; username: string };

export function TripScreen({ children }: { children: (ctx: Ctx) => React.ReactNode }) {
  return <RequireUser>{(username) => <Loaded username={username}>{children}</Loaded>}</RequireUser>;
}

function Loaded({ username, children }: { username: string; children: (ctx: Ctx) => React.ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const state = useTrip(id, username);
  return (
    <>
      <div className="flex flex-1 flex-col">
        {state.trip === undefined && <p className="p-6 text-sm text-muted-foreground">กำลังโหลด…</p>}
        {state.trip === null && <Header title="ไม่พบทริปนี้" back="/" />}
        {state.error && <p role="alert" className="px-5 pt-3 text-sm text-destructive">{state.error}</p>}
        {state.trip && children({ ...state, trip: state.trip, username })}
      </div>
      <BottomNav />
    </>
  );
}
