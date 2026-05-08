"use client";

import { Calendar, MapPin, Users, ArrowRight, Clock, Tag } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  type PublicEvent,
} from "@/lib/public-events-data";

// ── Helpers ───────────────────────────────────────────────────

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function FillRateBadge({ registered, capacity }: { registered: number; capacity: number }) {
  const rate = Math.round((registered / capacity) * 100);
  const isFull = registered >= capacity;
  const isAlmostFull = rate >= 80;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {registered}/{capacity} inscrits
        </span>
        <span
          className={cn(
            "font-semibold",
            isFull
              ? "text-rose-500"
              : isAlmostFull
              ? "text-amber-500"
              : "text-emerald-500"
          )}
        >
          {isFull ? "Complet" : isAlmostFull ? "Presque complet" : `${rate}%`}
        </span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isFull
              ? "bg-rose-500"
              : isAlmostFull
              ? "bg-amber-400"
              : "bg-emerald-500"
          )}
          style={{ width: `${Math.min(rate, 100)}%` }}
        />
      </div>
    </div>
  );
}

// ── Grid Card ─────────────────────────────────────────────────

function GridCard({ event }: { event: PublicEvent }) {
  const isFull = event.registeredCount >= event.capacity;

  return (
    <Link href={`/events/${event.id}`} className="block group h-full">
      <div className="h-full bg-card border border-border rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-300 flex flex-col">
        {/* Cover image */}
        <div className="relative h-48 overflow-hidden flex-shrink-0">
          <img
            src={event.coverUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

          {/* Category */}
          <div className="absolute top-3 left-3">
            <span
              className={cn(
                "px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-sm bg-black/30 border border-white/10",
                "text-white"
              )}
            >
              {CATEGORY_LABELS[event.category]}
            </span>
          </div>

          {/* Price */}
          <div className="absolute top-3 right-3">
            <span
              className={cn(
                "px-2.5 py-1 rounded-full text-xs font-bold backdrop-blur-sm",
                event.isFree
                  ? "bg-emerald-500/90 text-white"
                  : "bg-amber-500/90 text-white"
              )}
            >
              {event.isFree ? "Gratuit" : `${event.price} DA`}
            </span>
          </div>

          {/* Date overlay */}
          <div className="absolute bottom-3 left-3 text-white text-xs font-medium">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(event.startDate).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "short",
              })}
              {event.isMultiDay && (
                <span className="ml-1 px-1.5 py-0.5 rounded bg-white/20 text-white text-[10px]">
                  Multi-jours
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1 gap-3">
          <div>
            <h3 className="font-display font-semibold text-foreground text-base line-clamp-2 group-hover:text-primary transition-colors leading-snug mb-1.5">
              {event.title}
            </h3>
            <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
              {event.description}
            </p>
          </div>

          <div className="space-y-1.5 text-sm">
            <div className="flex items-start gap-2 text-muted-foreground">
              <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-primary/60" />
              <span className="line-clamp-1">
                {event.location} · {event.building.split("—")[0].trim()}
              </span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="w-3.5 h-3.5 flex-shrink-0 text-primary/60" />
              <span>{formatTime(event.startDate)} — {formatTime(event.endDate)}</span>
            </div>
          </div>

          {/* Organizer */}
          {event.clubName && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="w-5 h-5 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-[10px]">
                {event.clubName[0]}
              </div>
              {event.clubName}
            </div>
          )}

          <div className="mt-auto pt-2 border-t border-border/60">
            <FillRateBadge
              registered={event.registeredCount}
              capacity={event.capacity}
            />
          </div>

          {/* CTA */}
          <div className="flex items-center justify-between">
            <div className="flex gap-1 flex-wrap">
              {event.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md bg-accent text-accent-foreground text-[11px] font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
            <span className="text-primary text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
              Voir
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// ── List Card ─────────────────────────────────────────────────

function ListCard({ event }: { event: PublicEvent }) {
  return (
    <Link href={`/events/${event.id}`} className="block group">
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-300 flex gap-0">
        {/* Cover */}
        <div className="relative w-40 sm:w-56 flex-shrink-0 overflow-hidden">
          <img
            src={event.coverUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/20" />
          <div className="absolute top-3 left-3">
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-black/40 backdrop-blur-sm text-white border border-white/10">
              {CATEGORY_LABELS[event.category]}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 sm:p-5 flex flex-col gap-2 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display font-semibold text-foreground text-base line-clamp-1 group-hover:text-primary transition-colors">
              {event.title}
            </h3>
            <span
              className={cn(
                "px-2.5 py-1 rounded-full text-xs font-bold flex-shrink-0",
                event.isFree
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
              )}
            >
              {event.isFree ? "Gratuit" : `${event.price} DA`}
            </span>
          </div>

          <p className="text-muted-foreground text-sm line-clamp-1 sm:line-clamp-2">
            {event.description}
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-primary/60" />
              {new Date(event.startDate).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-primary/60" />
              {event.location}
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-primary/60" />
              {event.registeredCount}/{event.capacity}
            </span>
          </div>

          <div className="mt-auto flex items-center justify-between gap-4">
            <div className="flex-1">
              <FillRateBadge
                registered={event.registeredCount}
                capacity={event.capacity}
              />
            </div>
            <span className="text-primary text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all flex-shrink-0">
              Voir le détail
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// ── Exported Component ────────────────────────────────────────

export function EventCard({
  event,
  listMode = false,
}: {
  event: PublicEvent;
  listMode?: boolean;
}) {
  return listMode ? <ListCard event={event} /> : <GridCard event={event} />;
}
