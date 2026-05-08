"use client";

import { useState } from "react";
import { BackButton } from "@/components/shared/back-button";
import { motion } from "framer-motion";
import { Clock, CheckCircle2, XCircle, AlertCircle, Building2, Calendar, Search } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { ReservationStatus } from "@/types";

const RESERVATIONS = [
  { id: "r1", eventTitle: "Hackathon IA 2025", roomName: "Amphithéâtre Principal", startDate: "2025-05-15", status: "approved" as const, doyenComment: null },
  { id: "r2", eventTitle: "Conférence Cybersécurité", roomName: "Salle A201", startDate: "2025-06-02", status: "pending" as const, doyenComment: null },
  { id: "r3", eventTitle: "Atelier Design Thinking", roomName: "Salle B104", startDate: "2025-04-20", status: "rejected" as const, doyenComment: "Salle non disponible à cette date. Merci de choisir une autre date." },
  { id: "r4", eventTitle: "Tournoi de Robotique", roomName: "Espace Extérieur", startDate: "2025-07-10", status: "pending" as const, doyenComment: null },
  { id: "r5", eventTitle: "Séminaire Entrepreneuriat", roomName: "Aula Magna", startDate: "2025-03-10", status: "cancelled" as const, doyenComment: "Annulé par l'organisateur." },
];

const STATUS_CONFIG: Record<ReservationStatus, { label: string; icon: React.ElementType; cls: string }> = {
  pending:   { label: "En attente", icon: Clock, cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400" },
  approved:  { label: "Approuvé",  icon: CheckCircle2, cls: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400" },
  rejected:  { label: "Rejeté",   icon: XCircle, cls: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400" },
  cancelled: { label: "Annulé",   icon: AlertCircle, cls: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
};

export default function ReservationsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ReservationStatus | "all">("all");

  const filtered = RESERVATIONS.filter((r) => {
    const matchSearch = r.eventTitle.toLowerCase().includes(search.toLowerCase()) ||
      r.roomName.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || r.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="space-y-6">
      <BackButton />
      <PageHeader
        title="Mes demandes de réservation"
        description="Suivez l'état de vos demandes de réservation de salles."
       
      />
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <input
            className="w-full rounded-lg border border-border bg-background pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            placeholder="Rechercher…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none"
          value={filter}
          onChange={(e) => setFilter(e.target.value as ReservationStatus | "all")}
        >
          <option value="all">Tous</option>
          <option value="pending">En attente</option>
          <option value="approved">Approuvé</option>
          <option value="rejected">Rejeté</option>
          <option value="cancelled">Annulé</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
          <Clock size={40} className="mb-4 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">Aucune réservation trouvée.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r, i) => {
            const cfg = STATUS_CONFIG[r.status];
            const Icon = cfg.icon;
            return (
              <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="flex items-start gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-950">
                  <Building2 size={20} className="text-brand-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <p className="font-medium text-sm text-foreground">{r.eventTitle}</p>
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium", cfg.cls)}>
                      <Icon size={11} />{cfg.label}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 mt-1.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Building2 size={12} />{r.roomName}</span>
                    <span className="flex items-center gap-1"><Calendar size={12} />{formatDate(r.startDate)}</span>
                  </div>
                  {r.doyenComment && (
                    <p className="mt-2 text-xs text-muted-foreground italic border-l-2 border-border pl-2">"{r.doyenComment}"</p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
