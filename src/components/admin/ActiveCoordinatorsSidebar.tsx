"use client";

import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { cn } from "@/utils/classNames";

// Yer tutucu canlı koordinatör listesi. Backend bağlanınca socket.io ile gerçek
// liste burada güncellenir.
const MOCK_COORDINATORS = [
  { name: "Ayşe K.", region: "Hatay - Antakya", status: "online" },
  { name: "Mehmet T.", region: "Kahramanmaraş - Onikişubat", status: "online" },
  { name: "Zeynep A.", region: "Gaziantep - Şahinbey", status: "idle" },
  { name: "Burak S.", region: "Adıyaman - Merkez", status: "offline" },
  { name: "Elif Y.", region: "Malatya - Battalgazi", status: "online" },
];

export function ActiveCoordinatorsSidebar() {
  return (
    <Card 
      title="Canlı Koordinatör İzleme" 
      actions={<span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span></span>}
      className="h-full"
    >
      <ul className="space-y-2.5">
        {MOCK_COORDINATORS.map((c) => (
          <li
            key={c.name}
            className="flex items-center justify-between rounded-xl border border-slate-50 bg-slate-50/30 px-3.5 py-3 text-sm transition-all duration-300 hover:bg-slate-50 hover:border-slate-200/80 hover:shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className={cn(
                "h-2 w-2 rounded-full",
                c.status === "online" ? "bg-emerald-500 animate-pulse" : c.status === "idle" ? "bg-amber-500" : "bg-slate-300"
              )} />
              <div>
                <p className="font-semibold text-slate-800">{c.name}</p>
                <p className="text-xs text-slate-400 font-medium">{c.region}</p>
              </div>
            </div>
            <Badge
              tone={
                c.status === "online"
                  ? "green"
                  : c.status === "idle"
                    ? "yellow"
                    : "gray"
              }
            >
              {c.status === "online"
                ? "Çevrimiçi"
                : c.status === "idle"
                  ? "Beklemede"
                  : "Çevrimdışı"}
            </Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}
