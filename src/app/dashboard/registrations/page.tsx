"use client";

import { useState } from "react";  // ← ajout
import { motion } from "framer-motion";
import { BackButton } from "@/components/shared/back-button";
import { Ticket, Calendar, CheckCircle2, Clock, XCircle, QrCode } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { PUBLIC_EVENTS } from "@/lib/public-events-data";
import { CATEGORY_COLORS } from "@/lib/public-events-data";
import { cn, formatDate } from "@/lib/utils";

const REGISTRATIONS = [
  { id: "reg1", eventId: PUBLIC_EVENTS[0]?.id, status: "confirmed" as const },
  { id: "reg2", eventId: PUBLIC_EVENTS[2]?.id, status: "waitlist" as const },
  { id: "reg3", eventId: PUBLIC_EVENTS[4]?.id, status: "confirmed" as const },
  { id: "reg4", eventId: PUBLIC_EVENTS[1]?.id, status: "cancelled" as const },
];

const STATUS_CONFIG = {
  confirmed: { label: "Confirmé",        icon: CheckCircle2, cls: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400" },
  waitlist:  { label: "Liste d'attente", icon: Clock,         cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400" },
  cancelled: { label: "Annulé",          icon: XCircle,       cls: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
};

type TicketState = { event: (typeof PUBLIC_EVENTS)[0]; regId: string } | null;

export default function RegistrationsPage() {
  const [ticket, setTicket] = useState<TicketState>(null);  // ← ajout

  return (
    <div className="space-y-6">
      <BackButton />
      <PageHeader title="Mes inscriptions" description="Toutes vos inscriptions aux événements universitaires." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {(["confirmed", "waitlist", "cancelled"] as const).map((s) => {
          const count = REGISTRATIONS.filter((r) => r.status === s).length;
          const cfg = STATUS_CONFIG[s];
          return (
            <div key={s} className="rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{count}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{cfg.label}</p>
            </div>
          );
        })}
      </div>

      <div className="space-y-3">
        {REGISTRATIONS.map((reg, i) => {
          const ev = PUBLIC_EVENTS.find((e) => e.id === reg.eventId);
          if (!ev) return null;
          const cfg = STATUS_CONFIG[reg.status];
          const Icon = cfg.icon;
          return (
            <motion.div key={reg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="flex gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg">
                <img src={ev.coverUrl} alt={ev.title} className="h-full w-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <Link href={`/events/${ev.id}`} className="font-medium text-sm text-foreground hover:text-brand-600">
                    {ev.title}
                  </Link>
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium", cfg.cls)}>
                    <Icon size={11} />{cfg.label}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{formatDate(ev.startDate)} · {ev.location}</p>
                {reg.status === "confirmed" && (
                  <button
                    onClick={() => setTicket({ event: ev, regId: reg.id })}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs text-brand-600 hover:underline">
                    <QrCode size={12} /> Voir mon billet
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Ticket Modal */}
      {ticket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setTicket(null)}>
          <div className="w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl p-6"
            onClick={e => e.stopPropagation()}>
            <div className="text-center mb-4">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950 mb-3">
                <Ticket size={24} className="text-brand-600" />
              </div>
              <h3 className="font-bold text-foreground">{ticket.event.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{formatDate(ticket.event.startDate)} · {ticket.event.location}</p>
            </div>
            <div className="flex items-center justify-center my-4">
              <div className="h-32 w-32 rounded-xl bg-foreground/5 border-2 border-dashed border-border flex items-center justify-center">
                <QrCode size={64} className="text-foreground/30" />
              </div>
            </div>
            <div className="rounded-lg bg-muted px-4 py-2 text-center">
              <p className="text-xs text-muted-foreground">N° de billet</p>
              <p className="font-mono text-sm font-bold text-foreground tracking-widest mt-0.5">
                {ticket.regId.toUpperCase()}-{ticket.event.id.toUpperCase()}
              </p>
            </div>
            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-green-600 dark:text-green-400">
              <CheckCircle2 size={13} /> Inscription confirmée
            </div>
            <button onClick={() => setTicket(null)}
              className="mt-4 w-full rounded-lg border border-border py-2 text-sm text-muted-foreground hover:bg-muted transition-colors">
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}