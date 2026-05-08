"use client";

import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth.store";
import { ShieldOff } from "lucide-react";
import { CheckCircle2, XCircle, Building2, Calendar, AlertTriangle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useApprovalStore } from "@/store/approval.store";

const ALL_REQUESTS = [
  { id: "p1", eventTitle: "Hackathon IA 2025", requesterName: "Ahmed Benali", roomName: "Amphithéâtre Principal", startDate: "2025-06-15", endDate: "2025-06-16", isUrgent: true },
  { id: "p2", eventTitle: "Conférence Cybersécurité", requesterName: "Sara El Idrissi", roomName: "Salle A201", startDate: "2025-06-22", endDate: "2025-06-22", isUrgent: false },
  { id: "p3", eventTitle: "Tournoi de Robotique", requesterName: "Youssef Tahir", roomName: "Espace Extérieur", startDate: "2025-07-10", endDate: "2025-07-11", isUrgent: false },
];

export default function ReservationApprovalPage() {
  const { reservationStatuses, setReservationStatus } = useApprovalStore();
  const { canApproveReservations } = useAuthStore();

  // Fix #2 — Garde de rôle : seuls doyen et admin peuvent accéder
  if (!canApproveReservations()) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-900/30 text-red-600">
          <ShieldOff size={28} />
        </div>
        <div className="text-center">
          <p className="text-base font-semibold text-foreground">Accès refusé</p>
          <p className="text-sm text-muted-foreground mt-1">Seuls le Doyen et l'administrateur peuvent approuver les réservations.</p>
        </div>
        <Link href="/dashboard" className="text-sm text-brand-500 hover:text-brand-600 font-medium transition-colors">← Retour au tableau de bord</Link>
      </div>
    );
  }

  const getStatus = (id: string) => reservationStatuses[id] ?? "pending";

  const pending = ALL_REQUESTS.filter((r) => getStatus(r.id) === "pending");
  const done = ALL_REQUESTS.filter((r) => getStatus(r.id) !== "pending");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/reservations"
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={16} /> Retour
        </Link>
      </div>

      <PageHeader
        title="File d'approbation"
        description={`${pending.length} demande(s) en attente de votre décision.`}
      />

      {ALL_REQUESTS.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16">
          <CheckCircle2 size={40} className="mb-4 text-green-500/50" />
          <p className="text-sm text-muted-foreground">Aucune demande en attente.</p>
        </div>
      )}

      {pending.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">En attente</h3>
          {pending.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-950 flex-shrink-0">
                    <Building2 size={18} className="text-brand-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm text-foreground">{r.eventTitle}</p>
                      {r.isUrgent && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-600 dark:bg-red-900/20 dark:text-red-400">
                          <AlertTriangle size={10} /> URGENT
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">Par {r.requesterName}</p>
                    <div className="flex flex-wrap gap-x-4 mt-1.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Building2 size={11} />{r.roomName}</span>
                      <span className="flex items-center gap-1"><Calendar size={11} />{formatDate(r.startDate)}{r.startDate !== r.endDate ? ` → ${formatDate(r.endDate)}` : ""}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setReservationStatus(r.id, "rejected")}
                    className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20">
                    <XCircle size={13} /> Rejeter
                  </button>
                  <button onClick={() => setReservationStatus(r.id, "approved")}
                    className="flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 transition-colors">
                    <CheckCircle2 size={13} /> Approuver
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {done.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Traités</h3>
          {done.map((r) => (
            <div key={r.id} className={cn("flex items-center gap-3 rounded-lg border px-4 py-3 text-sm",
              getStatus(r.id) === "approved"
                ? "border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/10"
                : "border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-900/10")}>
              {getStatus(r.id) === "approved"
                ? <CheckCircle2 size={16} className="text-green-600 flex-shrink-0" />
                : <XCircle size={16} className="text-red-500 flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <span className="font-medium text-foreground">{r.eventTitle}</span>
                <span className="text-muted-foreground text-xs ml-2">— {r.roomName}</span>
              </div>
              <span className={cn("text-xs font-semibold flex-shrink-0",
                getStatus(r.id) === "approved" ? "text-green-600 dark:text-green-400" : "text-red-500")}>
                {getStatus(r.id) === "approved" ? "Approuvé" : "Rejeté"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
