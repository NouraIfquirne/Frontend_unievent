"use client";

import { useState } from "react";
import { BackButton } from "@/components/shared/back-button";
import { Building2, Plus, Search, Edit, Trash2, Users, CheckCircle2, AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const ROOMS = [
  { id: "r1", name: "Amphithéâtre Principal", building: "Bâtiment Central", capacity: 500, type: "Amphithéâtre", status: "disponible" as const },
  { id: "r2", name: "Salle A201", building: "Bâtiment A", capacity: 80, type: "Salle de conf.", status: "disponible" as const },
  { id: "r3", name: "Salle Informatique B104", building: "Bâtiment B", capacity: 30, type: "Salle info.", status: "disponible" as const },
  { id: "r4", name: "Aula Magna", building: "Bât. Administratif", capacity: 200, type: "Aula", status: "maintenance" as const },
  { id: "r5", name: "Espace Extérieur", building: "Campus", capacity: 1000, type: "Extérieur", status: "disponible" as const },
];

export default function AdminRoomsPage() {
  const [search, setSearch] = useState("");
  const filtered = ROOMS.filter((r) => r.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <BackButton />
      <PageHeader title="Gestion des salles" description="Configurez les espaces disponibles sur le campus.">
        <button className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 transition-colors">
          <Plus size={16} /> Ajouter une salle
        </button>
      </PageHeader>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
        <input className="w-full rounded-lg border border-border bg-background pl-9 pr-4 py-2 text-sm focus:outline-none"
          placeholder="Rechercher…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Salle</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground hidden sm:table-cell">Bâtiment</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground hidden md:table-cell">Type</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Capacité</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Statut</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                <td className="px-5 py-3.5 font-medium text-foreground">{r.name}</td>
                <td className="px-5 py-3.5 text-muted-foreground hidden sm:table-cell">{r.building}</td>
                <td className="px-5 py-3.5 text-muted-foreground hidden md:table-cell">{r.type}</td>
                <td className="px-5 py-3.5"><span className="flex items-center gap-1"><Users size={13} className="text-muted-foreground" />{r.capacity}</span></td>
                <td className="px-5 py-3.5">
                  <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                    r.status === "disponible" ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400")}>
                    {r.status === "disponible" ? <CheckCircle2 size={11} /> : <AlertCircle size={11} />}
                    {r.status === "disponible" ? "Disponible" : "Maintenance"}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Edit size={14} /></button>
                    <button className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors dark:hover:bg-red-900/20"><Trash2 size={14} /></button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
