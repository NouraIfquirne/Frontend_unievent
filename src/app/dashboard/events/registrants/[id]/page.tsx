"use client";

import { use } from "react";
import { motion } from "framer-motion";
import { Users, Search, Download, Mail, QrCode, CheckCircle2, Clock } from "lucide-react";
import { BackButton } from "@/components/shared/back-button";
import { PageHeader } from "@/components/shared/page-header";
import { useEventsStore } from "@/store/events.store";
import { cn } from "@/lib/utils";

// Fake registrants for demo
const generateRegistrants = (eventId: string, count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: `reg-${eventId}-${i}`,
    name: ["Amina Benali", "Youssef Tahir", "Sara El Idrissi", "Karim Mansouri", "Nora Alami",
           "Hassan Berrada", "Fatima Zahra", "Omar Tazi", "Leila Chraibi", "Mehdi Fassi"][i % 10],
    email: `etudiant${i + 1}@fst.ac.ma`,
    filiere: ["Génie Info", "Génie Civil", "Génie Mécanique", "Génie Électrique"][i % 4],
    annee: (i % 5) + 1,
    status: i % 7 === 0 ? "waitlist" as const : "confirmed" as const,
    registeredAt: new Date(Date.now() - i * 86400000 * 2).toISOString(),
  }));

export default function EventRegistrantsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { events } = useEventsStore();
  const event = events.find((e) => e.id === id);

  const registrants = generateRegistrants(id, event?.registeredCount ?? 12);
  const confirmed = registrants.filter((r) => r.status === "confirmed");
  const waitlist = registrants.filter((r) => r.status === "waitlist");

  if (!event) {
    return (
      <div className="space-y-4">
        <BackButton href="/dashboard/events/mine" />
        <p className="text-muted-foreground">Événement introuvable.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BackButton href="/dashboard/events/mine" />
      <PageHeader
        title={`Inscrits — ${event.title}`}
        description={`${confirmed.length} confirmé(s) · ${waitlist.length} en liste d'attente · ${event.capacity} places au total`}
      >
        <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors">
          <Download size={15} /> Exporter CSV
        </button>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{confirmed.length}</p>
          <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">Confirmés</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{waitlist.length}</p>
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">Liste d'attente</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{event.capacity - confirmed.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Places libres</p>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Étudiant</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground hidden sm:table-cell">Filière</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground hidden md:table-cell">Année</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Statut</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {registrants.map((r, i) => (
              <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                <td className="px-5 py-3.5">
                  <div>
                    <p className="font-medium text-foreground">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.email}</p>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-muted-foreground hidden sm:table-cell">{r.filiere}</td>
                <td className="px-5 py-3.5 text-muted-foreground hidden md:table-cell">Année {r.annee}</td>
                <td className="px-5 py-3.5">
                  <span className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                    r.status === "confirmed"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400"
                  )}>
                    {r.status === "confirmed" ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                    {r.status === "confirmed" ? "Confirmé" : "Liste d'attente"}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Envoyer un email">
                    <Mail size={14} />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
