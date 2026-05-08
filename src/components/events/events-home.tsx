"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, SlidersHorizontal, X, Calendar, MapPin,
  Tag, DollarSign, ChevronDown, Sparkles, ArrowRight,
  Filter, LayoutGrid, List,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  PUBLIC_EVENTS,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  LOCATIONS,
  type PublicEvent,
} from "@/lib/public-events-data";
import { EventCard } from "./event-card";

// ── Types ─────────────────────────────────────────────────────

interface Filters {
  search: string;
  category: string;
  location: string;
  priceType: "all" | "free" | "paid";
  dateRange: "all" | "this_week" | "this_month";
}

const INITIAL_FILTERS: Filters = {
  search: "",
  category: "all",
  location: "all",
  priceType: "all",
  dateRange: "all",
};

// ── Helpers ───────────────────────────────────────────────────

function isThisWeek(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  return date >= now && date <= new Date(now.getTime() + weekMs);
}

function isThisMonth(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  return (
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

function activeFilterCount(filters: Filters) {
  let c = 0;
  if (filters.category !== "all") c++;
  if (filters.location !== "all") c++;
  if (filters.priceType !== "all") c++;
  if (filters.dateRange !== "all") c++;
  return c;
}

// ── Main Component ────────────────────────────────────────────

export function EventsHome() {
  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const filtered = useMemo(() => {
    return PUBLIC_EVENTS.filter((ev) => {
      if (
        filters.search &&
        !ev.title.toLowerCase().includes(filters.search.toLowerCase()) &&
        !ev.description.toLowerCase().includes(filters.search.toLowerCase()) &&
        !ev.organizerName.toLowerCase().includes(filters.search.toLowerCase()) &&
        !ev.tags.some((t) =>
          t.toLowerCase().includes(filters.search.toLowerCase())
        )
      ) return false;
      if (filters.category !== "all" && ev.category !== filters.category)
        return false;
      if (
        filters.location !== "all" &&
        !ev.location.includes(filters.location) &&
        !ev.building.includes(filters.location)
      )
        return false;
      if (filters.priceType === "free" && !ev.isFree) return false;
      if (filters.priceType === "paid" && ev.isFree) return false;
      if (filters.dateRange === "this_week" && !isThisWeek(ev.startDate))
        return false;
      if (filters.dateRange === "this_month" && !isThisMonth(ev.startDate))
        return false;
      return true;
    });
  }, [filters]);

  const highlights = PUBLIC_EVENTS.filter((e) => e.isHighlight).slice(0, 3);
  const filtersActive = activeFilterCount(filters);

  return (
    <div className="min-h-screen bg-background">
      {/* ── Hero Banner ──────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 dark:from-[hsl(232_84%_10%)] dark:via-[hsl(232_84%_16%)] dark:to-[hsl(232_84%_28%)]">
        <div className="absolute inset-0 bg-gradient-mesh opacity-40" />
        <div className="absolute inset-0">
          {/* Decorative circles */}
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute -bottom-32 -left-16 w-72 h-72 rounded-full bg-white/5 blur-3xl" />
        </div>

        <div className="relative px-4 sm:px-6 lg:px-8 pt-12 pb-16 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4 text-gold" />
              {PUBLIC_EVENTS.length} événements à découvrir
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-white mb-4 tracking-tight">
              Événements
              <span className="block text-gold/90">Universitaires</span>
            </h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto mb-10">
              Conférences, ateliers, compétitions, sorties... Explorez et réservez votre place aux événements qui enrichissent votre vie étudiante.
            </p>

            {/* Search bar */}
            <div className="max-w-2xl mx-auto relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
              <input
                type="text"
                placeholder="Rechercher un événement, un organisateur, un tag..."
                value={filters.search}
                onChange={(e) => setFilter("search", e.target.value)}
                className="w-full pl-12 pr-12 py-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder:text-white/40 text-base focus:outline-none focus:ring-2 focus:ring-white/30 focus:bg-white/15 transition-all"
              />
              {filters.search && (
                <button
                  onClick={() => setFilter("search", "")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Highlighted Events ───────────────────────────────── */}
      {highlights.length > 0 && (
        <div className="bg-muted/30 border-b border-border/50">
          <div className="px-4 sm:px-6 lg:px-8 py-10 max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-display font-semibold text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-gold" />
                À la une
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {highlights.map((ev, i) => (
                <motion.div
                  key={ev.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <HighlightCard event={ev} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Main Content ─────────────────────────────────────── */}
      <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
          <div className="flex items-center gap-3 flex-1">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all",
                showFilters || filtersActive > 0
                  ? "bg-primary text-primary-foreground border-primary shadow-glow"
                  : "bg-card border-border text-foreground hover:border-primary/50"
              )}
            >
              <Filter className="w-4 h-4" />
              Filtres
              {filtersActive > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-white/20 text-xs font-bold">
                  {filtersActive}
                </span>
              )}
            </button>

            {filtersActive > 0 && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-dashed border-border text-sm text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-all"
              >
                <X className="w-3.5 h-3.5" />
                Réinitialiser
              </button>
            )}

            <p className="text-sm text-muted-foreground ml-auto sm:ml-0">
              <span className="font-semibold text-foreground">{filtered.length}</span>{" "}
              événement{filtered.length !== 1 ? "s" : ""}
            </p>
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-muted border border-border self-end sm:self-auto">
            {(["grid", "list"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={cn(
                  "p-1.5 rounded-md transition-all",
                  viewMode === mode
                    ? "bg-background shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {mode === "grid" ? (
                  <LayoutGrid className="w-4 h-4" />
                ) : (
                  <List className="w-4 h-4" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Filter panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="bg-card border border-border rounded-2xl p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Category */}
                <FilterSelect
                  label="Catégorie"
                  icon={<Tag className="w-4 h-4" />}
                  value={filters.category}
                  onChange={(v) => setFilter("category", v)}
                  options={[
                    { value: "all", label: "Toutes les catégories" },
                    ...Object.entries(CATEGORY_LABELS).map(([v, l]) => ({
                      value: v,
                      label: l,
                    })),
                  ]}
                />
                {/* Location */}
                <FilterSelect
                  label="Lieu"
                  icon={<MapPin className="w-4 h-4" />}
                  value={filters.location}
                  onChange={(v) => setFilter("location", v)}
                  options={[
                    { value: "all", label: "Tous les lieux" },
                    ...LOCATIONS.map((l) => ({ value: l, label: l })),
                  ]}
                />
                {/* Price */}
                <FilterSelect
                  label="Tarif"
                  icon={<DollarSign className="w-4 h-4" />}
                  value={filters.priceType}
                  onChange={(v) =>
                    setFilter("priceType", v as Filters["priceType"])
                  }
                  options={[
                    { value: "all", label: "Tous les tarifs" },
                    { value: "free", label: "Gratuit" },
                    { value: "paid", label: "Payant" },
                  ]}
                />
                {/* Date */}
                <FilterSelect
                  label="Date"
                  icon={<Calendar className="w-4 h-4" />}
                  value={filters.dateRange}
                  onChange={(v) =>
                    setFilter("dateRange", v as Filters["dateRange"])
                  }
                  options={[
                    { value: "all", label: "Toutes les dates" },
                    { value: "this_week", label: "Cette semaine" },
                    { value: "this_month", label: "Ce mois" },
                  ]}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Events grid/list */}
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-muted flex items-center justify-center">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-xl font-display font-semibold text-foreground mb-2">
                Aucun événement trouvé
              </p>
              <p className="text-muted-foreground mb-6">
                Essayez de modifier vos filtres ou votre recherche
              </p>
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
              >
                <X className="w-4 h-4" />
                Réinitialiser les filtres
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              className={cn(
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
                  : "flex flex-col gap-4"
              )}
            >
              {filtered.map((ev, i) => (
                <motion.div
                  key={ev.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <EventCard event={ev} listMode={viewMode === "list"} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────

function FilterSelect({
  label,
  icon,
  value,
  onChange,
  options,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <label className="block text-xs font-medium text-muted-foreground mb-1.5">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {icon}
        </span>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all cursor-pointer"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>
    </div>
  );
}

function HighlightCard({ event }: { event: PublicEvent }) {
  const fillRate = Math.round((event.registeredCount / event.capacity) * 100);
  const date = new Date(event.startDate);
  const dateStr = date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });

  return (
    <Link href={`/events/${event.id}`} className="block group">
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-card">
        {/* Cover */}
        <img
          src={event.coverUrl}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span
            className={cn(
              "px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-sm",
              CATEGORY_COLORS[event.category]
            )}
          >
            {CATEGORY_LABELS[event.category]}
          </span>
        </div>
        {/* Date badge */}
        <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm border border-white/10 rounded-lg px-2.5 py-1.5 text-center">
          <p className="text-white text-xs font-bold uppercase leading-none">
            {date.toLocaleDateString("fr-FR", { month: "short" })}
          </p>
          <p className="text-white text-lg font-bold leading-tight">
            {date.getDate()}
          </p>
        </div>
        {/* Bottom info */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-white font-display font-semibold text-sm line-clamp-2 mb-1 group-hover:text-primary transition-colors">
            {event.title}
          </h3>
          <div className="flex items-center justify-between">
            <span className="text-white/60 text-xs flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {event.location}
            </span>
            <span className="text-white/70 text-xs">
              {fillRate}% rempli
            </span>
          </div>
          {/* Fill bar */}
          <div className="mt-2 h-1 bg-white/20 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                fillRate > 80
                  ? "bg-rose-400"
                  : fillRate > 50
                  ? "bg-amber-400"
                  : "bg-emerald-400"
              )}
              style={{ width: `${fillRate}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
