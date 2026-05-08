"use client";

import { motion } from "framer-motion";
import { BackButton } from "@/components/shared/back-button";
import { Calendar, MapPin, Clock, Ticket } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { PUBLIC_EVENTS } from "@/lib/public-events-data";
import { CATEGORY_COLORS } from "@/lib/public-events-data";
import { cn, formatDate } from "@/lib/utils";

// Simulate: student is registered to first 3 events
const MY_EVENT_IDS = [PUBLIC_EVENTS[0]?.id, PUBLIC_EVENTS[2]?.id, PUBLIC_EVENTS[4]?.id].filter(Boolean);

export default function MyAgendaPage() {
  const myEvents = PUBLIC_EVENTS.filter((e) => MY_EVENT_IDS.includes(e.id));

  return (
    <div className="space-y-6">
      <BackButton />
      <PageHeader title="Mon Agenda" description="Vos événements auxquels vous êtes inscrit(e)." />

      {myEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16">
          <Calendar size={40} className="mb-4 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">Vous n'êtes inscrit(e) à aucun événement.</p>
          <Link href="/dashboard/events" className="mt-4 text-sm text-brand-600 hover:underline">
            Parcourir les événements →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myEvents.map((ev, i) => (
            <motion.div key={ev.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
              className="flex gap-4 rounded-xl border border-border bg-card p-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg">
                <img src={ev.coverUrl} alt={ev.title} className="h-full w-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <Link href={`/events/${ev.id}`} className="font-semibold text-sm text-foreground hover:text-brand-600 transition-colors">
                    {ev.title}
                  </Link>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium", CATEGORY_COLORS[ev.category])}>
                    {ev.category}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Calendar size={11} />{formatDate(ev.startDate)}</span>
                  <span className="flex items-center gap-1"><MapPin size={11} />{ev.location}</span>
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
                  <Ticket size={11} /> Inscrit(e) · Confirmé
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
