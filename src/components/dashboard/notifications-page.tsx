"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, CheckCheck, Trash2, Filter,
  CheckCircle2, XCircle, Clock, Users, Zap, Calendar,
} from "lucide-react";
import { ALL_NOTIFICATIONS } from "@/lib/fake-data";
import { BackButton } from "@/components/shared/back-button";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import type { Notification, NotificationType } from "@/types";

// ── Icon map ──────────────────────────────────────────────────

const TYPE_CONFIG: Record<
  NotificationType,
  { icon: React.ElementType; color: string; bg: string }
> = {
  event_approved: {
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-100 dark:bg-emerald-900/30",
  },
  event_rejected: {
    icon: XCircle,
    color: "text-red-500",
    bg: "bg-red-100 dark:bg-red-900/30",
  },
  event_cancelled: {
    icon: XCircle,
    color: "text-red-400",
    bg: "bg-red-100 dark:bg-red-900/30",
  },
  reservation_approved: {
    icon: CheckCircle2,
    color: "text-brand-500",
    bg: "bg-brand-100 dark:bg-brand-900/30",
  },
  reservation_rejected: {
    icon: XCircle,
    color: "text-red-500",
    bg: "bg-red-100 dark:bg-red-900/30",
  },
  event_reminder: {
    icon: Clock,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-100 dark:bg-amber-900/30",
  },
  new_registration: {
    icon: Users,
    color: "text-cyan-600 dark:text-cyan-400",
    bg: "bg-cyan-100 dark:bg-cyan-900/30",
  },
  system: {
    icon: Zap,
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-100 dark:bg-purple-900/30",
  },
};

const TYPE_LABELS: Record<NotificationType, string> = {
  event_approved: "Approbation",
  event_rejected: "Rejet",
  event_cancelled: "Annulation",
  reservation_approved: "Réservation",
  reservation_rejected: "Réservation",
  event_reminder: "Rappel",
  new_registration: "Inscription",
  system: "Système",
};

// ── Filter chips ──────────────────────────────────────────────

const FILTERS = [
  { id: "all", label: "Toutes" },
  { id: "unread", label: "Non lues" },
  { id: "event_approved", label: "Approbations" },
  { id: "new_registration", label: "Inscriptions" },
  { id: "reservation_approved", label: "Réservations" },
  { id: "system", label: "Système" },
] as const;

type FilterId = typeof FILTERS[number]["id"];

// ── Notification Item ─────────────────────────────────────────

function NotificationItem({
  notification,
  onRead,
  onDelete,
}: {
  notification: Notification;
  onRead: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const config = TYPE_CONFIG[notification.type];
  const Icon = config.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group relative flex gap-4 rounded-xl border p-4 transition-all cursor-pointer",
        notification.isRead
          ? "border-border bg-card hover:bg-muted/30"
          : "border-brand-200 dark:border-brand-800/50 bg-brand-50/50 dark:bg-brand-900/10 hover:bg-brand-50 dark:hover:bg-brand-900/20"
      )}
      onClick={() => onRead(notification.id)}
    >
      {/* Unread dot */}
      {!notification.isRead && (
        <div className="absolute left-4 top-4 mt-0.5 h-1.5 w-1.5 rounded-full bg-brand-500" />
      )}

      {/* Icon */}
      <div
        className={cn(
          "mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl",
          config.bg,
          config.color,
          !notification.isRead && "ml-3"
        )}
      >
        <Icon size={16} />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-semibold text-foreground">{notification.title}</p>
              <span className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
                config.bg, config.color
              )}>
                {TYPE_LABELS[notification.type]}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              {notification.message}
            </p>
          </div>
          <p className="flex-shrink-0 text-[10px] text-muted-foreground/70 whitespace-nowrap">
            {formatRelativeTime(notification.createdAt)}
          </p>
        </div>
      </div>

      {/* Delete button */}
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(notification.id); }}
        className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
      >
        <Trash2 size={12} />
      </button>
    </motion.div>
  );
}

// ── Main Component ─────────────────────────────────────────────

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(ALL_NOTIFICATIONS);
  const [filter, setFilter] = useState<FilterId>("all");

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  function markAsRead(id: string) {
    setNotifications((ns) =>
      ns.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  }

  function markAllAsRead() {
    setNotifications((ns) => ns.map((n) => ({ ...n, isRead: true })));
  }

  function deleteNotif(id: string) {
    setNotifications((ns) => ns.filter((n) => n.id !== id));
  }

  function clearAll() {
    setNotifications([]);
  }

  const filtered = notifications.filter((n) => {
    if (filter === "all") return true;
    if (filter === "unread") return !n.isRead;
    return n.type === filter;
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <BackButton />
      <PageHeader
        title="Notifications"
        description={
          unreadCount > 0
            ? `${unreadCount} notification${unreadCount > 1 ? "s" : ""} non lue${unreadCount > 1 ? "s" : ""}`
            : "Toutes les notifications lues"
        }
      >
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead} className="gap-1.5 text-xs">
              <CheckCheck size={13} />
              Tout marquer lu
            </Button>
          )}
          {notifications.length > 0 && (
            <Button variant="outline" size="sm" onClick={clearAll} className="gap-1.5 text-xs text-destructive hover:text-destructive">
              <Trash2 size={13} />
              Tout effacer
            </Button>
          )}
        </div>
      </PageHeader>

      {/* Filter chips */}
      <div className="flex items-center gap-2 flex-wrap">
        {FILTERS.map(({ id, label }) => {
          const count =
            id === "all"
              ? notifications.length
              : id === "unread"
              ? unreadCount
              : notifications.filter((n) => n.type === id).length;

          return (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all",
                filter === id
                  ? "bg-brand-500 text-white shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
              )}
            >
              {label}
              {count > 0 && (
                <span className={cn(
                  "flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold",
                  filter === id ? "bg-white/20 text-white" : "bg-background text-foreground"
                )}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Notifications list */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {filtered.length > 0 ? (
            filtered.map((n) => (
              <NotificationItem
                key={n.id}
                notification={n}
                onRead={markAsRead}
                onDelete={deleteNotif}
              />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 py-16"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Bell size={20} className="text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">Aucune notification</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {filter === "unread"
                    ? "Vous avez lu toutes vos notifications"
                    : "Aucune notification dans cette catégorie"}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
