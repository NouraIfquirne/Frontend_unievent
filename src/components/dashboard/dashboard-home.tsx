"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar, Users, TrendingUp, Award,
  Clock, CheckCircle2, Zap,
  ArrowRight, FileText, Star,
  Building2, BookOpen, BarChart2,
} from "lucide-react";
import Link from "next/link";
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line,
} from "recharts";
import { useAuthStore } from "@/store/auth.store";
import { StatCard } from "@/components/shared/stat-card";
import {
  FAKE_STATS,
  MONTHLY_EVENTS_DATA,
  CATEGORY_DATA,
  FILL_RATE_DATA,
  RECENT_EVENTS,
  ACTIVITY_FEED,
  TOP_CLUBS,
} from "@/lib/fake-data";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import type { NotificationType } from "@/types";

// ── Helpers ───────────────────────────────────────────────────

const CATEGORY_LABELS: Record<string, string> = {
  conference: "Conférence",
  atelier: "Atelier",
  competition: "Compétition",
  culturel: "Culturel",
  sportif: "Sportif",
  autre: "Autre",
};

// Fix #5 — STATUS_CONFIG unifié, couvrant tous les statuts de types/index.ts
const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  draft:               { label: "Brouillon",         className: "status-draft" },
  submitted:           { label: "Soumis",            className: "status-submitted" },
  verified:            { label: "Vérifié",           className: "status-verified" },
  pending_reservation: { label: "En attente salle",  className: "status-pending" },
  approved:            { label: "Approuvé",          className: "status-approved" },
  rejected:            { label: "Refusé",            className: "status-rejected" },
  cancelled:           { label: "Annulé",            className: "status-cancelled" },
  done:                { label: "Terminé",           className: "status-done" },
  // ReservationStatus aliases
  pending:             { label: "En attente",        className: "status-pending" },
};

const ACTIVITY_ICONS: Record<NotificationType, React.ElementType> = {
  event_approved: CheckCircle2,
  event_rejected: Clock,
  event_cancelled: Clock,
  reservation_approved: CheckCircle2,
  reservation_rejected: Clock,
  event_reminder: Clock,
  new_registration: Users,
  system: Zap,
};

const ACTIVITY_COLORS: Record<NotificationType, string> = {
  event_approved: "text-emerald-500",
  event_rejected: "text-red-500",
  event_cancelled: "text-red-400",
  reservation_approved: "text-brand-500",
  reservation_rejected: "text-red-500",
  event_reminder: "text-amber-500",
  new_registration: "text-cyan-500",
  system: "text-purple-500",
};

// ── Custom Tooltip ─────────────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-md text-xs">
      <p className="font-medium text-foreground mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
          {p.name}: <span className="font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

// ── Shared: Activity Feed ──────────────────────────────────────
function ActivityFeed({ maxItems = 5 }: { maxItems?: number }) {
  return (
    <div className="space-y-3">
      {ACTIVITY_FEED.slice(0, maxItems).map((item, i) => {
        const Icon = ACTIVITY_ICONS[item.type] ?? Zap;
        return (
          <motion.div key={item.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.05 }} className="flex items-start gap-3">
            <div className={cn("mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-muted", ACTIVITY_COLORS[item.type])}>
              <Icon size={13} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-foreground leading-relaxed">{item.message}</p>
              <div className="flex items-center gap-2 mt-0.5">
                {item.actor && <span className="text-[10px] text-muted-foreground font-medium">{item.actor}</span>}
                {item.actor && <span className="text-[10px] text-muted-foreground/40">·</span>}
                <span className="text-[10px] text-muted-foreground/70">{formatRelativeTime(item.time)}</span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ── Shared: Recent Events Table ───────────────────────────────
function RecentEventsTable() {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.4 }} className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Événements récents</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Prochains événements planifiés</p>
        </div>
        <Link href="/dashboard/events" className="text-xs text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1 transition-colors">
          Voir tout <ArrowRight size={12} />
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="px-5 py-2.5 text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Titre</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Club</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Date</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Inscriptions</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Statut</th>
            </tr>
          </thead>
          <tbody>
            {RECENT_EVENTS.map((event, i) => {
              const status = STATUS_CONFIG[event.status] ?? STATUS_CONFIG.draft;
              const fillPercent = Math.round((event.registrations / event.capacity) * 100);
              return (
                <motion.tr key={event.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.42 + i * 0.04 }} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-3">
                    <div>
                      <p className="text-sm font-medium text-foreground truncate max-w-[220px]">{event.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{CATEGORY_LABELS[event.category]}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3"><p className="text-xs text-muted-foreground truncate max-w-[120px]">{event.club}</p></td>
                  <td className="px-4 py-3"><p className="text-xs text-foreground">{new Date(event.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</p></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <p className="text-xs text-foreground font-medium">{event.registrations}/{event.capacity}</p>
                      <div className="h-1 w-20 rounded-full bg-muted overflow-hidden">
                        <div className={cn("h-full rounded-full transition-all", fillPercent >= 90 ? "bg-emerald-500" : fillPercent >= 60 ? "bg-brand-500" : "bg-amber-400")} style={{ width: `${fillPercent}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium", status.className)}>{status.label}</span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

// ── Shared: Top Clubs ─────────────────────────────────────────
function TopClubs({ linkHref }: { linkHref: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.45 }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-foreground">Top Clubs</h2>
        {/* Fix #4 — le href est passé par le parent selon le rôle */}
        <Link href={linkHref} className="text-xs text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1 transition-colors">
          Voir tout <ArrowRight size={12} />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {TOP_CLUBS.map((club, i) => (
          <motion.div key={club.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.47 + i * 0.05 }} className="rounded-xl border border-border bg-card p-4 shadow-card hover:shadow-card-hover transition-shadow">
            <div className={cn("h-8 w-8 rounded-lg bg-gradient-to-br flex items-center justify-center mb-3 text-white text-xs font-bold", club.color)}>{club.name.charAt(0)}</div>
            <p className="text-xs font-semibold text-foreground leading-tight mb-2">{club.name}</p>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px]"><span className="text-muted-foreground">Événements</span><span className="font-medium text-foreground">{club.events}</span></div>
              <div className="flex justify-between text-[10px]"><span className="text-muted-foreground">Membres</span><span className="font-medium text-foreground">{club.members}</span></div>
              <div className="flex justify-between text-[10px]"><span className="text-muted-foreground">Note</span><span className="font-medium text-amber-500">★ {club.rating}</span></div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ════════════════════════════════════════════════════════════════
// ROLE VIEWS
// ════════════════════════════════════════════════════════════════

function EtudiantDashboard() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Mes inscriptions" value={3} icon={<Calendar size={18} />} delay={0} />
        <StatCard title="Événements à venir" value={2} icon={<Clock size={18} />} delay={0.07} />
        <StatCard title="Événements passés" value={8} icon={<CheckCircle2 size={18} />} delay={0.14} />
        <StatCard title="Ma note moyenne" value="4.5" icon={<Star size={18} />} delay={0.21} />
      </div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.25 }} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          { href: "/dashboard/events", icon: <BookOpen size={20} />, color: "bg-brand-50 dark:bg-brand-950 text-brand-600", label: "Catalogue des événements", desc: "Découvrez et inscrivez-vous aux prochains événements" },
          { href: "/dashboard/my-agenda", icon: <Calendar size={20} />, color: "bg-cyan-50 dark:bg-cyan-950 text-cyan-600", label: "Mon agenda", desc: "Consultez vos événements à venir" },
        ].map((a) => (
          <Link key={a.href} href={a.href} className="group flex items-center gap-4 rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover transition-all">
            <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg group-hover:scale-110 transition-transform", a.color)}>{a.icon}</div>
            <div><p className="text-sm font-semibold text-foreground">{a.label}</p><p className="text-xs text-muted-foreground mt-0.5">{a.desc}</p></div>
            <ArrowRight size={16} className="ml-auto text-muted-foreground group-hover:text-foreground transition-colors" />
          </Link>
        ))}
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="rounded-xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div><h2 className="text-sm font-semibold text-foreground">Événements recommandés</h2><p className="text-xs text-muted-foreground mt-0.5">Sélectionnés selon vos centres d'intérêt</p></div>
          <Link href="/dashboard/events" className="text-xs text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1 transition-colors">Voir tout <ArrowRight size={12} /></Link>
        </div>
        <div className="space-y-3">
          {RECENT_EVENTS.filter(e => e.status === "approved").slice(0, 3).map((event, i) => (
            <motion.div key={event.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.32 + i * 0.05 }} className="flex items-center gap-3 rounded-lg border border-border/50 p-3 hover:bg-muted/20 transition-colors">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-950 text-brand-600 text-xs font-bold">{new Date(event.date).getDate()}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground truncate">{event.title}</p>
                <p className="text-xs text-muted-foreground">{event.club} · {CATEGORY_LABELS[event.category]}</p>
              </div>
              <div className="text-right flex-shrink-0"><p className="text-xs text-muted-foreground">{event.registrations}/{event.capacity}</p><p className="text-[10px] text-muted-foreground/60">places</p></div>
            </motion.div>
          ))}
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.35 }} className="rounded-xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">Activité récente</h2>
          <Link href="/dashboard/notifications" className="text-xs text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1 transition-colors">Tout voir <ArrowRight size={12} /></Link>
        </div>
        <ActivityFeed maxItems={3} />
      </motion.div>
    </div>
  );
}

function PresidentDashboard() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Mes événements" value={7} icon={<Calendar size={18} />} trend={{ value: 2, label: "ce mois" }} delay={0} />
        <StatCard title="Total inscriptions" value={324} icon={<Users size={18} />} trend={{ value: 15, label: "vs mois dernier" }} delay={0.07} />
        <StatCard title="En attente approbation" value={2} icon={<Clock size={18} />} delay={0.14} />
        <StatCard title="Note moyenne" value="4.5" icon={<Star size={18} />} delay={0.21} />
      </div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.25 }} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { href: "/dashboard/events/create", icon: <BarChart2 size={20} />, color: "bg-brand-50 dark:bg-brand-950 text-brand-600", label: "Créer un événement", desc: "Soumettre un nouvel événement" },
          { href: "/dashboard/events/mine", icon: <FileText size={20} />, color: "bg-amber-50 dark:bg-amber-950 text-amber-600", label: "Mes événements", desc: "Gérer vos événements soumis" },
          { href: "/dashboard/reservations", icon: <Building2 size={20} />, color: "bg-emerald-50 dark:bg-emerald-950 text-emerald-600", label: "Réservations salles", desc: "Suivi de vos demandes de salles" },
        ].map((a) => (
          <Link key={a.href} href={a.href} className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-card hover:shadow-card-hover transition-all">
            <div className={cn("flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg group-hover:scale-110 transition-transform", a.color)}>{a.icon}</div>
            <div className="min-w-0"><p className="text-sm font-semibold text-foreground">{a.label}</p><p className="text-xs text-muted-foreground mt-0.5 leading-tight">{a.desc}</p></div>
          </Link>
        ))}
      </motion.div>
      <RecentEventsTable />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.4 }} className="rounded-xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">Activité récente</h2>
          <Link href="/dashboard/notifications" className="text-xs text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1 transition-colors">Tout voir <ArrowRight size={12} /></Link>
        </div>
        <ActivityFeed />
      </motion.div>
    </div>
  );
}

function ResponsableDashboard() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Événements ce mois" value={FAKE_STATS.eventsThisMonth} icon={<Calendar size={18} />} trend={{ value: 12, label: "vs mois dernier" }} delay={0} />
        <StatCard title="À vérifier" value={4} icon={<Clock size={18} />} delay={0.07} />
        <StatCard title="Inscriptions totales" value={FAKE_STATS.totalRegistrations.toLocaleString("fr-FR")} icon={<Users size={18} />} delay={0.14} />
        <StatCard title="Taux de remplissage" value={`${FAKE_STATS.avgFillRate}%`} icon={<TrendingUp size={18} />} trend={{ value: -3, label: "vs mois dernier" }} delay={0.21} />
      </div>
      {/* Fix #6 — File de vérification visible pour le responsable_evenements */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.25 }} className="rounded-xl border border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-900/10 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-foreground">File de vérification</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Événements soumis par les présidents de clubs — en attente de votre vérification avant transmission au Doyen</p>
          </div>
          <Link href="/dashboard/events/verify" className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 transition-colors">
            Traiter <ArrowRight size={12} />
          </Link>
        </div>
        <div className="space-y-2">
          {RECENT_EVENTS.filter(e => ["submitted", "draft"].includes(e.status)).slice(0, 3).map((event) => (
            <div key={event.id} className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">{event.title}</p>
                <p className="text-xs text-muted-foreground">{event.club}</p>
              </div>
              <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium", STATUS_CONFIG[event.status]?.className ?? "status-draft")}>
                {STATUS_CONFIG[event.status]?.label ?? event.status}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="mb-5"><h2 className="text-sm font-semibold text-foreground">Événements & Inscriptions</h2><p className="text-xs text-muted-foreground mt-0.5">Évolution sur 9 mois</p></div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MONTHLY_EVENTS_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradR" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(232 84% 55%)" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="hsl(232 84% 55%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91% / 0.5)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="events" name="Événements" stroke="hsl(232 84% 55%)" strokeWidth={2} fill="url(#gradR)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.35 }} className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="mb-4"><h2 className="text-sm font-semibold text-foreground">Répartition par catégorie</h2><p className="text-xs text-muted-foreground mt-0.5">Cette année académique</p></div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={CATEGORY_DATA} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                {CATEGORY_DATA.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />)}
              </Pie>
              <Tooltip content={({ active, payload }) => active && payload?.length ? (
                <div className="rounded-lg border border-border bg-popover px-3 py-1.5 text-xs shadow-md">
                  <p className="font-semibold text-foreground">{payload[0].name}</p>
                  <p className="text-muted-foreground">{payload[0].value} événements</p>
                </div>
              ) : null} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-1.5">
            {CATEGORY_DATA.slice(0, 4).map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-muted-foreground"><span className="h-2 w-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />{cat.name}</span>
                <span className="font-medium text-foreground">{cat.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
      <RecentEventsTable />
    </div>
  );
}

function DoyenDashboard() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Événements ce mois" value={FAKE_STATS.eventsThisMonth} icon={<Calendar size={18} />} trend={{ value: 12, label: "vs mois dernier" }} delay={0} />
        <StatCard title="Réservations en attente" value={FAKE_STATS.pendingReservations} icon={<Building2 size={18} />} delay={0.07} />
        <StatCard title="Clubs actifs" value={FAKE_STATS.activeClubs} icon={<Users size={18} />} delay={0.14} />
        <StatCard title="Note moyenne" value={FAKE_STATS.avgRating} icon={<Award size={18} />} delay={0.21} />
      </div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.25 }} className="rounded-xl border border-red-200 bg-red-50/40 dark:border-red-900 dark:bg-red-900/10 p-5">
        <div className="flex items-center justify-between mb-4">
          <div><h2 className="text-sm font-semibold text-foreground">Réservations en attente</h2><p className="text-xs text-muted-foreground mt-0.5">Demandes de salles nécessitant votre approbation</p></div>
          <Link href="/dashboard/reservations/approval" className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700 transition-colors">
            Traiter les demandes <ArrowRight size={12} />
          </Link>
        </div>
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600"><Building2 size={18} /></div>
          <div>
            <p className="text-sm font-medium text-foreground">{FAKE_STATS.pendingReservations} demandes en attente</p>
            <p className="text-xs text-muted-foreground">dont 1 urgente</p>
          </div>
        </div>
      </motion.div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="mb-5"><h2 className="text-sm font-semibold text-foreground">Événements & Inscriptions</h2><p className="text-xs text-muted-foreground mt-0.5">Vue institutionnelle — 9 mois</p></div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MONTHLY_EVENTS_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradDE" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(232 84% 55%)" stopOpacity={0.15} /><stop offset="95%" stopColor="hsl(232 84% 55%)" stopOpacity={0} /></linearGradient>
                <linearGradient id="gradDR" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(199 89% 48%)" stopOpacity={0.15} /><stop offset="95%" stopColor="hsl(199 89% 48%)" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91% / 0.5)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area yAxisId="left" type="monotone" dataKey="events" name="Événements" stroke="hsl(232 84% 55%)" strokeWidth={2} fill="url(#gradDE)" dot={false} activeDot={{ r: 4 }} />
              <Area yAxisId="right" type="monotone" dataKey="registrations" name="Inscriptions" stroke="hsl(199 89% 48%)" strokeWidth={2} fill="url(#gradDR)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.35 }} className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="mb-4"><h2 className="text-sm font-semibold text-foreground">Taux de remplissage</h2><p className="text-xs text-muted-foreground mt-0.5">Évolution mensuelle (%)</p></div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={FILL_RATE_DATA} margin={{ top: 0, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91% / 0.5)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis domain={[40, 90]} tick={{ fontSize: 10, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="taux" name="Taux %" stroke="hsl(43 96% 56%)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: "hsl(43 96% 56%)" }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
      <RecentEventsTable />
      {/* Doyen voit les Top Clubs — lien vers /admin/clubs (route correcte) */}
      <TopClubs linkHref="/admin/clubs" />
    </div>
  );
}

function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Événements ce mois" value={FAKE_STATS.eventsThisMonth} icon={<Calendar size={18} />} trend={{ value: 12, label: "vs mois dernier" }} delay={0} />
        <StatCard title="Inscriptions totales" value={FAKE_STATS.totalRegistrations.toLocaleString("fr-FR")} icon={<Users size={18} />} trend={{ value: 8, label: "vs mois dernier" }} delay={0.07} />
        <StatCard title="Taux de remplissage" value={`${FAKE_STATS.avgFillRate}%`} icon={<TrendingUp size={18} />} trend={{ value: -3, label: "vs mois dernier" }} delay={0.14} />
        <StatCard title="Note moyenne" value={FAKE_STATS.avgRating} description={`${FAKE_STATS.activeClubs} clubs actifs`} icon={<Award size={18} />} trend={{ value: 5, label: "vs mois dernier" }} delay={0.21} />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between mb-5">
            <div><h2 className="text-sm font-semibold text-foreground">Événements & Inscriptions</h2><p className="text-xs text-muted-foreground mt-0.5">Évolution sur 9 mois</p></div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground"><span className="h-2 w-2 rounded-full bg-brand-500" />Événements</span>
              <span className="flex items-center gap-1.5 text-muted-foreground"><span className="h-2 w-2 rounded-full bg-cyan-400" />Inscriptions</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MONTHLY_EVENTS_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradAE" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(232 84% 55%)" stopOpacity={0.15} /><stop offset="95%" stopColor="hsl(232 84% 55%)" stopOpacity={0} /></linearGradient>
                <linearGradient id="gradAR" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(199 89% 48%)" stopOpacity={0.15} /><stop offset="95%" stopColor="hsl(199 89% 48%)" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91% / 0.5)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area yAxisId="left" type="monotone" dataKey="events" name="Événements" stroke="hsl(232 84% 55%)" strokeWidth={2} fill="url(#gradAE)" dot={false} activeDot={{ r: 4 }} />
              <Area yAxisId="right" type="monotone" dataKey="registrations" name="Inscriptions" stroke="hsl(199 89% 48%)" strokeWidth={2} fill="url(#gradAR)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.27 }} className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="mb-4"><h2 className="text-sm font-semibold text-foreground">Répartition par catégorie</h2><p className="text-xs text-muted-foreground mt-0.5">Cette année académique</p></div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={CATEGORY_DATA} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                {CATEGORY_DATA.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />)}
              </Pie>
              <Tooltip content={({ active, payload }) => active && payload?.length ? (
                <div className="rounded-lg border border-border bg-popover px-3 py-1.5 text-xs shadow-md">
                  <p className="font-semibold text-foreground">{payload[0].name}</p>
                  <p className="text-muted-foreground">{payload[0].value} événements</p>
                </div>
              ) : null} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-1.5">
            {CATEGORY_DATA.slice(0, 4).map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-muted-foreground"><span className="h-2 w-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />{cat.name}</span>
                <span className="font-medium text-foreground">{cat.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="mb-4"><h2 className="text-sm font-semibold text-foreground">Taux de remplissage</h2><p className="text-xs text-muted-foreground mt-0.5">Évolution mensuelle (%)</p></div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={FILL_RATE_DATA} margin={{ top: 0, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91% / 0.5)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis domain={[40, 90]} tick={{ fontSize: 10, fill: "hsl(220 9% 46%)" }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="taux" name="Taux %" stroke="hsl(43 96% 56%)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: "hsl(43 96% 56%)" }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.35 }} className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div><h2 className="text-sm font-semibold text-foreground">Activité récente</h2><p className="text-xs text-muted-foreground mt-0.5">Dernières actions sur la plateforme</p></div>
            <Link href="/dashboard/notifications" className="text-xs text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1 transition-colors">Tout voir <ArrowRight size={12} /></Link>
          </div>
          <ActivityFeed />
        </motion.div>
      </div>
      <RecentEventsTable />
      {/* Fix #4 — lien corrigé /admin/clubs pour l'admin */}
      <TopClubs linkHref="/admin/clubs" />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// MAIN — dispatch par rôle
// ════════════════════════════════════════════════════════════════

export function DashboardHome() {
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Bonjour";
    if (h < 18) return "Bon après-midi";
    return "Bonsoir";
  };

  const firstName = mounted ? (user?.firstName ?? "Utilisateur") : "";

  const subtitles: Record<string, string> = {
    etudiant: "Découvrez et rejoignez les événements de votre campus.",
    president_club: "Gérez les événements de votre club et suivez vos inscriptions.",
    responsable_evenements: "Vérifiez les événements soumis et suivez l'activité de la plateforme.",
    doyen: "Vue institutionnelle — approbation des réservations et suivi global.",
    admin: "Vue d'ensemble complète de la plateforme UniEvent.",
  };

  const subtitle = user ? (subtitles[user.role] ?? "Voici un aperçu de l'activité aujourd'hui.") : "";

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-2xl">👋</span>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {greeting()},{" "}
            <span className="text-gradient">{firstName}</span>
          </h1>
        </div>
        <p className="text-muted-foreground text-sm">{subtitle}</p>
      </motion.div>

      {/* Dispatch par rôle — Fix #1 */}
      {!user || user.role === "etudiant" ? (
        <EtudiantDashboard />
      ) : user.role === "president_club" ? (
        <PresidentDashboard />
      ) : user.role === "responsable_evenements" ? (
        <ResponsableDashboard />
      ) : user.role === "doyen" ? (
        <DoyenDashboard />
      ) : (
        <AdminDashboard />
      )}
    </div>
  );
}
