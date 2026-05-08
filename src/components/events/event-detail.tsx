"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar, MapPin, Users, Clock, ArrowLeft, Tag,
  CheckCircle2, Share2, Heart, ExternalLink, ChevronLeft,
  ChevronRight, X, Info, User, Building2, Star,
  Ticket, AlertCircle, GraduationCap,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  PUBLIC_EVENTS,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  type PublicEvent,
} from "@/lib/public-events-data";

// ── Helpers ───────────────────────────────────────────────────

function formatDate(dateStr: string, opts?: Intl.DateTimeFormatOptions) {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    ...opts,
  });
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ── Gallery Lightbox ──────────────────────────────────────────

function Lightbox({
  images,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  images: string[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
        onClick={onClose}
      >
        <X className="w-7 h-7" />
      </button>
      <button
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
        onClick={(e) => { e.stopPropagation(); onPrev(); }}
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
        onClick={(e) => { e.stopPropagation(); onNext(); }}
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      <motion.img
        key={index}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        src={images[index]}
        alt={`Photo ${index + 1}`}
        className="max-h-[85vh] max-w-full object-contain rounded-xl"
        onClick={(e) => e.stopPropagation()}
      />
      <div className="absolute bottom-4 text-white/50 text-sm">
        {index + 1} / {images.length}
      </div>
    </motion.div>
  );
}

// ── Registration Panel ────────────────────────────────────────

function RegistrationPanel({ event }: { event: PublicEvent }) {
  const [registered, setRegistered] = useState(false);
  const fillRate = Math.round((event.registeredCount / event.capacity) * 100);
  const isFull = event.registeredCount >= event.capacity;
  const remaining = event.capacity - event.registeredCount;

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-card sticky top-6">
      <div className="text-center mb-6">
        <div className={cn(
          "inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-lg mb-2",
          event.isFree
            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
        )}>
          <Ticket className="w-5 h-5" />
          {event.isFree ? "Entrée Gratuite" : `${event.price} DA`}
        </div>
        {!event.isFree && (
          <p className="text-xs text-muted-foreground">Paiement sur place</p>
        )}
      </div>

      {/* Fill rate */}
      <div className="mb-5">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">
            <span className="font-semibold text-foreground">{event.registeredCount}</span> inscrits
          </span>
          <span className="text-muted-foreground">
            Capacité : <span className="font-semibold text-foreground">{event.capacity}</span>
          </span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(fillRate, 100)}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={cn(
              "h-full rounded-full",
              isFull ? "bg-rose-500" : fillRate > 80 ? "bg-amber-400" : "bg-emerald-500"
            )}
          />
        </div>
        {!isFull && remaining <= 10 && (
          <p className="text-xs text-amber-500 mt-2 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            Plus que {remaining} places disponibles !
          </p>
        )}
      </div>

      {/* Date reminder */}
      <div className="space-y-3 mb-6 text-sm">
        <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/50">
          <Calendar className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-foreground">
              {formatDate(event.startDate, { weekday: "long", day: "numeric", month: "long" })}
            </p>
            <p className="text-muted-foreground">
              {formatTime(event.startDate)} — {formatTime(event.endDate)}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/50">
          <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-foreground">{event.location}</p>
            <p className="text-muted-foreground">{event.building}</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      {registered ? (
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold mb-2">
            <CheckCircle2 className="w-5 h-5" />
            Inscription confirmée !
          </div>
          <p className="text-xs text-muted-foreground">
            Un QR code vous sera envoyé par email.
          </p>
        </div>
      ) : isFull ? (
        <button
          disabled
          className="w-full py-3.5 rounded-xl bg-muted text-muted-foreground font-semibold text-sm cursor-not-allowed"
        >
          Événement complet
        </button>
      ) : (
        <button
          onClick={() => setRegistered(true)}
          className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all shadow-glow"
        >
          S'inscrire maintenant
        </button>
      )}

      {!isFull && !registered && (
        <p className="text-center text-xs text-muted-foreground mt-3">
          Annulation gratuite jusqu'à 48h avant
        </p>
      )}
    </div>
  );
}

// ── Main Detail Page ──────────────────────────────────────────

export function EventDetail({ eventId }: { eventId: string }) {
  const event = PUBLIC_EVENTS.find((e) => e.id === eventId);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [liked, setLiked] = useState(false);

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl font-display font-semibold mb-2">
            Événement introuvable
          </p>
          <Link
            href="/events"
            className="text-primary hover:underline text-sm"
          >
            Retour aux événements
          </Link>
        </div>
      </div>
    );
  }

  const similar = PUBLIC_EVENTS.filter(
    (e) => e.id !== event.id && e.category === event.category
  ).slice(0, 3);

  const galleryImages = event.gallery.length > 0 ? event.gallery : [event.coverUrl];

  return (
    <>
      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            images={galleryImages}
            index={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onPrev={() =>
              setLightboxIndex((i) =>
                i !== null ? (i - 1 + galleryImages.length) % galleryImages.length : 0
              )
            }
            onNext={() =>
              setLightboxIndex((i) =>
                i !== null ? (i + 1) % galleryImages.length : 0
              )
            }
          />
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-background">
        {/* ── Hero Image ───────────────────────────────────── */}
        <div className="relative h-72 sm:h-96 lg:h-[28rem] overflow-hidden">
          <img
            src={event.coverUrl}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

          {/* Back button */}
          <div className="absolute top-4 left-4">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-black/30 backdrop-blur-sm border border-white/10 text-white text-sm hover:bg-black/50 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Retour aux événements</span>
            </Link>
          </div>

          {/* Like & Share */}
          <div className="absolute top-4 right-4 flex gap-2">
            <button
              onClick={() => setLiked(!liked)}
              className={cn(
                "p-2 rounded-xl backdrop-blur-sm border transition-all",
                liked
                  ? "bg-rose-500/80 border-rose-400/30 text-white"
                  : "bg-black/30 border-white/10 text-white hover:bg-black/50"
              )}
            >
              <Heart className={cn("w-5 h-5", liked && "fill-current")} />
            </button>
            <button className="p-2 rounded-xl bg-black/30 backdrop-blur-sm border border-white/10 text-white hover:bg-black/50 transition-all">
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          {/* Title area */}
          <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-10">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-wrap gap-2 mb-3">
                <span
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold",
                    CATEGORY_COLORS[event.category]
                  )}
                >
                  {CATEGORY_LABELS[event.category]}
                </span>
                {event.isMultiDay && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300">
                    Multi-jours
                  </span>
                )}
                <span
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold",
                    event.isFree
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-amber-500/20 text-amber-300"
                  )}
                >
                  {event.isFree ? "Gratuit" : `${event.price} DA`}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-white tracking-tight">
                {event.title}
              </h1>
            </div>
          </div>
        </div>

        {/* ── Content ──────────────────────────────────────── */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-8">
              {/* Quick info chips */}
              <div className="flex flex-wrap gap-3">
                <InfoChip icon={<Calendar className="w-4 h-4" />} label={formatDate(event.startDate)} />
                <InfoChip icon={<Clock className="w-4 h-4" />} label={`${formatTime(event.startDate)} — ${formatTime(event.endDate)}`} />
                <InfoChip icon={<MapPin className="w-4 h-4" />} label={event.location} />
                <InfoChip icon={<Users className="w-4 h-4" />} label={`${event.registeredCount} / ${event.capacity} participants`} />
              </div>

              {/* Description */}
              <section>
                <h2 className="text-xl font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5 text-primary" />
                  À propos de l'événement
                </h2>
                <div className="bg-card border border-border rounded-2xl p-6">
                  {event.longDescription.split("\n\n").map((para, i) => (
                    <p
                      key={i}
                      className="text-muted-foreground leading-relaxed text-[15px] mb-4 last:mb-0"
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </section>

              {/* Organizer */}
              <section>
                <h2 className="text-xl font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  Organisateur
                </h2>
                <div className="bg-card border border-border rounded-2xl p-5 flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0 shadow-glow">
                    {event.organizerName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-semibold text-foreground text-base">
                      {event.organizerName}
                    </p>
                    {event.clubName && (
                      <p className="text-primary text-sm font-medium">
                        {event.clubName}
                      </p>
                    )}
                    <p className="text-muted-foreground text-sm mt-1">
                      Organisateur vérifié de l'université
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  </div>
                </div>
              </section>

              {/* Speakers */}
              {event.speakers.length > 0 && (
                <section>
                  <h2 className="text-xl font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    Intervenants
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {event.speakers.map((speaker) => (
                      <div
                        key={speaker.name}
                        className="bg-card border border-border rounded-xl p-4 flex items-center gap-3"
                      >
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {speaker.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground text-sm truncate">
                            {speaker.name}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            {speaker.role}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Gallery */}
              {event.gallery.length > 0 && (
                <section>
                  <h2 className="text-xl font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-primary" />
                    Galerie
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {galleryImages.map((img, i) => (
                      <motion.button
                        key={i}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setLightboxIndex(i)}
                        className={cn(
                          "relative overflow-hidden rounded-xl aspect-video focus-ring group",
                          i === 0 && galleryImages.length >= 3
                            ? "col-span-2 row-span-2 aspect-auto h-full"
                            : ""
                        )}
                      >
                        <img
                          src={img}
                          alt={`Galerie ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                          <ExternalLink className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </section>
              )}

              {/* Tags */}
              <section>
                <h2 className="text-xl font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-primary" />
                  Tags
                </h2>
                <div className="flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3.5 py-1.5 rounded-full bg-accent text-accent-foreground text-sm font-medium border border-border"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </section>

              {/* Location */}
              <section>
                <h2 className="text-xl font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Lieu
                </h2>
                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <div className="aspect-[16/6] bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center relative">
                    {/* Faux map placeholder */}
                    <div className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--border)) 1px, transparent 0)`,
                        backgroundSize: "32px 32px",
                      }}
                    />
                    <div className="text-center z-10">
                      <MapPin className="w-10 h-10 text-primary mx-auto mb-2" />
                      <p className="font-semibold text-foreground">{event.location}</p>
                      <p className="text-sm text-muted-foreground">{event.building}</p>
                    </div>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">{event.location}</p>
                      <p className="text-sm text-muted-foreground">{event.building}</p>
                    </div>
                    <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors">
                      <ExternalLink className="w-4 h-4" />
                      Itinéraire
                    </button>
                  </div>
                </div>
              </section>
            </div>

            {/* Right sidebar */}
            <div className="lg:col-span-1">
              <RegistrationPanel event={event} />
            </div>
          </div>

          {/* Similar events */}
          {similar.length > 0 && (
            <section className="mt-12 pt-8 border-t border-border">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-display font-semibold text-foreground">
                  Événements similaires
                </h2>
                <Link
                  href="/events"
                  className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
                >
                  Voir tous
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {similar.map((ev) => (
                  <SimilarCard key={ev.id} event={ev} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

// ── Sub-components ────────────────────────────────────────────

function InfoChip({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-card border border-border text-sm text-foreground shadow-sm">
      <span className="text-primary">{icon}</span>
      {label}
    </div>
  );
}

function SimilarCard({ event }: { event: PublicEvent }) {
  return (
    <Link href={`/events/${event.id}`} className="block group">
      <div className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/30 hover:shadow-card-hover transition-all duration-300">
        <div className="relative h-32 overflow-hidden">
          <img
            src={event.coverUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="absolute bottom-2 left-2">
            <span
              className={cn(
                "px-2 py-0.5 rounded text-[11px] font-semibold",
                CATEGORY_COLORS[event.category]
              )}
            >
              {CATEGORY_LABELS[event.category]}
            </span>
          </div>
        </div>
        <div className="p-3">
          <h3 className="font-semibold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors mb-1">
            {event.title}
          </h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3" />
            {new Date(event.startDate).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "short",
            })}
          </div>
        </div>
      </div>
    </Link>
  );
}
