import * as React from "react";
import { cn } from "@/lib/utils";

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn("overflow-hidden rounded-2xl border bg-card text-card-foreground", className)} {...props} />;
}

export { Card };
