"use client";

import { useState } from "react";
import { BackButton } from "@/components/shared/back-button";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Clock, Eye, Calendar, MapPin, Users, Search } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { PUBLIC_EVENTS, CATEGORY_COLORS } from "@/lib/public-events-data";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

type ApprovalStatus = "pending" | "approved" | "rejected";

export default function AdminEventsPage() {
  const [statuses, setStatuses] = useState<Record<string, ApprovalStatus>>(
    Object.fromEntries(PUBLIC_EVENTS.slice(0, 6).map((e, i) => [e.id, i < 3 ? "pending" : i === 3 ? "approved" : "rejected"]))
  );
  const [search, setSearch] = useState("");

  const events = PUBLIC_EVENTS.slice(0, 6).filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase())
  );

  const pending = events.filter(e => statuses[e.id] === "pending");
  const done = events.filter(e => statuses[e.id] !== "pending");

  function handle(id: string, action: "approved" | "rejected") {
    setStatuses(prev => ({ ...prev, [id]: action }));
  }

  return (
    <div className="space-y-6">
      <BackButton />
      <PageHeader title="Approbation des événements" description={`${pending.length} événement(s) en attente d'approbation.`} />

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
        <input className="w-full rounded-lg border border-border bg-background pl-9 pr-4 py-2 text-sm focus:outline-none"
          placeholder="Rechercher…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {pending.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">En attente</h3>
          {pending.map((ev, i) => (
            <motion.div key={ev.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="flex gap-4">
                <img src={ev.coverUrl} alt={ev.title} className="h-16 w-24 rounded-lg object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <p className="font-semibold text-sm text-foreground">{ev.title}</p>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium", CATEGORY_COLORS[ev.category])}>
                      {ev.category}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 mt-1.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar size={11} />{formatDate(ev.startDate)}</span>
                    <span className="flex items-center gap-1"><MapPin size={11} />{ev.location}</span>
                    <span className="flex items-center gap-1"><Users size={11} />{ev.capacity} places</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => handle(ev.id, "rejected")}
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20">
                  <XCircle size={13} /> Rejeter
                </button>
                <button onClick={() => handle(ev.id, "approved")}
                  className="flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 transition-colors">
                  <CheckCircle2 size={13} /> Approuver
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {done.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Traités</h3>
          {done.map(ev => (
            <div key={ev.id} className={cn("flex items-center gap-3 rounded-lg border px-4 py-3 text-sm",
              statuses[ev.id] === "approved"
                ? "border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/10"
                : "border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-900/10")}>
              {statuses[ev.id] === "approved"
                ? <CheckCircle2 size={16} className="text-green-600 flex-shrink-0" />
                : <XCircle size={16} className="text-red-500 flex-shrink-0" />}
              <span className="font-medium text-foreground truncate">{ev.title}</span>
              <span className={cn("ml-auto text-xs font-semibold flex-shrink-0",
                statuses[ev.id] === "approved" ? "text-green-600 dark:text-green-400" : "text-red-500")}>
                {statuses[ev.id] === "approved" ? "Approuvé" : "Rejeté"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
