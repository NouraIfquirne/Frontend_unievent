"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Filter, ChevronDown, ChevronLeft, ChevronRight,
  Crown, Shield, UserCheck, UserX, MoreHorizontal,
  ArrowUpDown, ArrowUp, ArrowDown, Eye, Edit2,
  CheckCircle2, XCircle, AlertCircle, Clock,
  Users, UserCog, Star, TrendingUp,
  X, SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  ADMIN_USERS,
  getUserStats,
  ROLE_LABELS,
  ROLE_COLORS,
  STATUS_COLORS,
  STATUS_LABELS,
  type AdminUser,
  type UserRole,
  type UserStatus,
} from "@/lib/admin-users-data";

// ── Types ─────────────────────────────────────────────────────

type SortField = "name" | "role" | "status" | "joinedAt" | "lastSeen" | "eventsAttended";
type SortDir = "asc" | "desc";

interface Filters {
  role: UserRole | "all";
  status: UserStatus | "all";
  premium: "all" | "yes" | "no";
  verified: "all" | "yes" | "no";
}

const PAGE_SIZE = 8;

// ── Helpers ───────────────────────────────────────────────────

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

function formatRelative(iso: string) {
  const now = new Date("2026-05-06T12:00:00Z");
  const d = new Date(iso);
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (mins < 60) return `Il y a ${mins}m`;
  if (hours < 24) return `Il y a ${hours}h`;
  if (days < 30) return `Il y a ${days}j`;
  return formatDate(iso);
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

const AVATAR_COLORS = [
  "from-blue-500 to-indigo-600",
  "from-purple-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-cyan-500 to-sky-600",
];

function avatarColor(id: string) {
  const idx = id.charCodeAt(id.length - 1) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

// ── Sub-components ────────────────────────────────────────────

function UserAvatar({ user, size = "md" }: { user: AdminUser; size?: "sm" | "md" | "lg" }) {
  const s = size === "sm" ? "w-8 h-8 text-xs" : size === "lg" ? "w-12 h-12 text-base" : "w-9 h-9 text-sm";
  return (
    <div className={cn("relative flex-shrink-0 rounded-full bg-gradient-to-br flex items-center justify-center font-semibold text-white", s, avatarColor(user.id))}>
      {getInitials(user.name)}
      {user.isPremium && (
        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-amber-400 rounded-full flex items-center justify-center shadow-sm">
          <Crown size={7} className="text-amber-900" />
        </span>
      )}
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border", ROLE_COLORS[role])}>
      {ROLE_LABELS[role]}
    </span>
  );
}

function StatusBadge({ status }: { status: UserStatus }) {
  const icons: Record<UserStatus, React.ReactNode> = {
    active: <CheckCircle2 size={10} />,
    inactive: <Clock size={10} />,
    suspended: <XCircle size={10} />,
  };
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border", STATUS_COLORS[status])}>
      {icons[status]}{STATUS_LABELS[status]}
    </span>
  );
}

// ── Sort Header ───────────────────────────────────────────────

function SortHeader({
  field, label, current, dir, onSort,
}: {
  field: SortField; label: string; current: SortField; dir: SortDir; onSort: (f: SortField) => void;
}) {
  const active = current === field;
  return (
    <button
      onClick={() => onSort(field)}
      className={cn(
        "flex items-center gap-1 text-xs font-semibold uppercase tracking-wide transition-colors",
        active ? "text-admin-accent" : "text-white/40 hover:text-white/70"
      )}
    >
      {label}
      {active ? (dir === "asc" ? <ArrowUp size={11} /> : <ArrowDown size={11} />) : <ArrowUpDown size={11} className="opacity-30" />}
    </button>
  );
}

// ── Main Component ────────────────────────────────────────────

export function AdminUsersHome() {
  const [users, setUsers] = useState<AdminUser[]>(ADMIN_USERS);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>({ role: "all", status: "all", premium: "all", verified: "all" });
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState<{ field: SortField; dir: SortDir }>({ field: "joinedAt", dir: "desc" });
  const [page, setPage] = useState(1);
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const [editRoleModal, setEditRoleModal] = useState<AdminUser | null>(null);

  const stats = useMemo(() => getUserStats(users), [users]);

  // ── Filtering + Search + Sort ─────────────────────────────

  const filtered = useMemo(() => {
    let list = [...users];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q) ||
          (u.studentId?.toLowerCase().includes(q) ?? false)
      );
    }

    if (filters.role !== "all") list = list.filter((u) => u.role === filters.role);
    if (filters.status !== "all") list = list.filter((u) => u.status === filters.status);
    if (filters.premium === "yes") list = list.filter((u) => u.isPremium);
    if (filters.premium === "no") list = list.filter((u) => !u.isPremium);
    if (filters.verified === "yes") list = list.filter((u) => u.verified);
    if (filters.verified === "no") list = list.filter((u) => !u.verified);

    list.sort((a, b) => {
      let valA: string | number = "";
      let valB: string | number = "";
      switch (sort.field) {
        case "name": valA = a.name; valB = b.name; break;
        case "role": valA = a.role; valB = b.role; break;
        case "status": valA = a.status; valB = b.status; break;
        case "joinedAt": valA = a.joinedAt; valB = b.joinedAt; break;
        case "lastSeen": valA = a.lastSeen; valB = b.lastSeen; break;
        case "eventsAttended": valA = a.eventsAttended; valB = b.eventsAttended; break;
      }
      const cmp = valA < valB ? -1 : valA > valB ? 1 : 0;
      return sort.dir === "asc" ? cmp : -cmp;
    });

    return list;
  }, [users, search, filters, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = useCallback((field: SortField) => {
    setSort((s) => ({ field, dir: s.field === field && s.dir === "asc" ? "desc" : "asc" }));
    setPage(1);
  }, []);

  const setFilter = <K extends keyof Filters>(key: K, val: Filters[K]) => {
    setFilters((f) => ({ ...f, [key]: val }));
    setPage(1);
  };

  // ── Actions ───────────────────────────────────────────────

  const toggleStatus = useCallback((id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "active" ? "inactive" : "active" }
          : u
      )
    );
    setActionMenu(null);
  }, []);

  const suspendUser = useCallback((id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === "suspended" ? "active" : "suspended" } : u
      )
    );
    setActionMenu(null);
  }, []);

  const changeRole = useCallback((id: string, role: UserRole) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role } : u))
    );
    setEditRoleModal(null);
  }, []);

  // ── Active filter count ───────────────────────────────────
  const activeFilters = Object.values(filters).filter((v) => v !== "all").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Utilisateurs</h1>
          <p className="text-sm text-white/50 mt-0.5">
            {stats.total} comptes · {stats.active} actifs · {stats.premium} premium
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: stats.total, icon: Users, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Actifs", value: stats.active, icon: UserCheck, color: "text-emerald-400", bg: "bg-emerald-500/10" },
          { label: "Premium", value: stats.premium, icon: Crown, color: "text-amber-400", bg: "bg-amber-500/10" },
          { label: "Suspendus", value: stats.suspended, icon: AlertCircle, color: "text-red-400", bg: "bg-red-500/10" },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-admin-card border border-white/[0.06] rounded-xl p-4 flex items-center gap-3">
            <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0", bg)}>
              <Icon size={16} className={color} />
            </div>
            <div>
              <div className="text-xl font-bold text-white leading-none">{value}</div>
              <div className="text-xs text-white/40 mt-0.5">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Filters Bar */}
      <div className="bg-admin-card border border-white/[0.06] rounded-xl p-4 space-y-3">
        <div className="flex gap-2">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="Rechercher par nom, email, département, ID..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-admin-accent/50 focus:bg-white/[0.06] transition-all"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                <X size={13} />
              </button>
            )}
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={cn(
              "flex items-center gap-2 px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-all",
              showFilters || activeFilters > 0
                ? "bg-admin-accent/15 border-admin-accent/40 text-admin-accent"
                : "bg-white/[0.04] border-white/[0.08] text-white/60 hover:text-white/80 hover:bg-white/[0.06]"
            )}
          >
            <SlidersHorizontal size={14} />
            Filtres
            {activeFilters > 0 && (
              <span className="bg-admin-accent text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                {activeFilters}
              </span>
            )}
          </button>
        </div>

        {/* Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="pt-3 border-t border-white/[0.06] grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Role filter */}
                <FilterSelect
                  label="Rôle"
                  value={filters.role}
                  onChange={(v) => setFilter("role", v as Filters["role"])}
                  options={[
                    { value: "all", label: "Tous les rôles" },
                    { value: "admin", label: "Administrateur" },
                    { value: "doyen", label: "Doyen" },
                    { value: "responsable_evenements", label: "Resp. Événements" },
                    { value: "president_club", label: "Président Club" },
                    { value: "etudiant", label: "Étudiant" },
                  ]}
                />
                {/* Status filter */}
                <FilterSelect
                  label="Statut"
                  value={filters.status}
                  onChange={(v) => setFilter("status", v as Filters["status"])}
                  options={[
                    { value: "all", label: "Tous les statuts" },
                    { value: "active", label: "Actif" },
                    { value: "inactive", label: "Inactif" },
                    { value: "suspended", label: "Suspendu" },
                  ]}
                />
                {/* Premium filter */}
                <FilterSelect
                  label="Premium"
                  value={filters.premium}
                  onChange={(v) => setFilter("premium", v as Filters["premium"])}
                  options={[
                    { value: "all", label: "Tous" },
                    { value: "yes", label: "Premium ✦" },
                    { value: "no", label: "Standard" },
                  ]}
                />
                {/* Verified filter */}
                <FilterSelect
                  label="Vérification"
                  value={filters.verified}
                  onChange={(v) => setFilter("verified", v as Filters["verified"])}
                  options={[
                    { value: "all", label: "Tous" },
                    { value: "yes", label: "Vérifié" },
                    { value: "no", label: "Non vérifié" },
                  ]}
                />
              </div>
              {activeFilters > 0 && (
                <button
                  onClick={() => { setFilters({ role: "all", status: "all", premium: "all", verified: "all" }); setPage(1); }}
                  className="mt-2 text-xs text-white/40 hover:text-white/70 transition-colors flex items-center gap-1"
                >
                  <X size={11} /> Réinitialiser les filtres
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results count */}
        <div className="flex items-center justify-between text-xs text-white/40">
          <span>
            {filtered.length} résultat{filtered.length !== 1 ? "s" : ""}
            {search && <> pour &quot;<span className="text-white/60">{search}</span>&quot;</>}
          </span>
          <span>Page {page}/{totalPages}</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-admin-card border border-white/[0.06] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                <th className="text-left px-4 py-3 w-[260px]">
                  <SortHeader field="name" label="Utilisateur" current={sort.field} dir={sort.dir} onSort={handleSort} />
                </th>
                <th className="text-left px-4 py-3">
                  <SortHeader field="role" label="Rôle" current={sort.field} dir={sort.dir} onSort={handleSort} />
                </th>
                <th className="text-left px-4 py-3">
                  <SortHeader field="status" label="Statut" current={sort.field} dir={sort.dir} onSort={handleSort} />
                </th>
                <th className="text-left px-4 py-3">
                  <SortHeader field="eventsAttended" label="Événements" current={sort.field} dir={sort.dir} onSort={handleSort} />
                </th>
                <th className="text-left px-4 py-3">
                  <SortHeader field="lastSeen" label="Vu" current={sort.field} dir={sort.dir} onSort={handleSort} />
                </th>
                <th className="text-left px-4 py-3">
                  <SortHeader field="joinedAt" label="Inscription" current={sort.field} dir={sort.dir} onSort={handleSort} />
                </th>
                <th className="px-4 py-3 w-10" />
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="wait">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-white/30 text-sm">
                      Aucun utilisateur trouvé
                    </td>
                  </tr>
                ) : (
                  paginated.map((user, i) => (
                    <motion.tr
                      key={user.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-white/[0.04] hover:bg-white/[0.025] transition-colors group"
                    >
                      {/* User */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={user} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-medium text-white truncate">{user.name}</span>
                              {user.isPremium && <Crown size={11} className="text-amber-400 flex-shrink-0" />}
                              {!user.verified && (
                                <span className="text-[9px] text-amber-500/70 bg-amber-500/10 border border-amber-500/20 px-1.5 rounded-full">Non vérifié</span>
                              )}
                            </div>
                            <div className="text-xs text-white/40 truncate">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      {/* Role */}
                      <td className="px-4 py-3"><RoleBadge role={user.role} /></td>
                      {/* Status */}
                      <td className="px-4 py-3"><StatusBadge status={user.status} /></td>
                      {/* Events */}
                      <td className="px-4 py-3">
                        <div className="text-sm text-white/70">
                          <span className="font-medium text-white">{user.eventsAttended}</span>
                          <span className="text-white/30"> participés</span>
                        </div>
                        {user.eventsCreated > 0 && (
                          <div className="text-xs text-white/40">{user.eventsCreated} créés</div>
                        )}
                      </td>
                      {/* Last seen */}
                      <td className="px-4 py-3 text-xs text-white/50">{formatRelative(user.lastSeen)}</td>
                      {/* Joined */}
                      <td className="px-4 py-3 text-xs text-white/50">{formatDate(user.joinedAt)}</td>
                      {/* Actions */}
                      <td className="px-4 py-3 relative">
                        <button
                          onClick={() => setActionMenu(actionMenu === user.id ? null : user.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg text-white/30 hover:text-white/80 hover:bg-white/[0.06] transition-all opacity-0 group-hover:opacity-100"
                        >
                          <MoreHorizontal size={14} />
                        </button>
                        <AnimatePresence>
                          {actionMenu === user.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActionMenu(null)} />
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                                transition={{ duration: 0.12 }}
                                className="absolute right-2 top-10 z-20 bg-[hsl(226_40%_11%)] border border-white/10 rounded-xl shadow-2xl py-1.5 min-w-[180px]"
                              >
                                <Link
                                  href={`/admin/users/${user.id}`}
                                  className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-white/70 hover:text-white hover:bg-white/[0.05] transition-colors"
                                  onClick={() => setActionMenu(null)}
                                >
                                  <Eye size={13} />Voir le profil
                                </Link>
                                <button
                                  onClick={() => { setEditRoleModal(user); setActionMenu(null); }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-white/70 hover:text-white hover:bg-white/[0.05] transition-colors"
                                >
                                  <UserCog size={13} />Modifier le rôle
                                </button>
                                <div className="border-t border-white/[0.06] my-1" />
                                <button
                                  onClick={() => toggleStatus(user.id)}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-white/70 hover:text-white hover:bg-white/[0.05] transition-colors"
                                >
                                  {user.status === "active" ? (
                                    <><UserX size={13} className="text-amber-400" />Désactiver</>
                                  ) : (
                                    <><UserCheck size={13} className="text-emerald-400" />Activer</>
                                  )}
                                </button>
                                <button
                                  onClick={() => suspendUser(user.id)}
                                  className={cn(
                                    "w-full flex items-center gap-2.5 px-3.5 py-2 text-sm transition-colors",
                                    user.status === "suspended"
                                      ? "text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/5"
                                      : "text-red-400 hover:text-red-300 hover:bg-red-500/5"
                                  )}
                                >
                                  {user.status === "suspended" ? (
                                    <><CheckCircle2 size={13} />Lever la suspension</>
                                  ) : (
                                    <><XCircle size={13} />Suspendre</>
                                  )}
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.06] bg-white/[0.01]">
            <span className="text-xs text-white/40">
              {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} sur {filtered.length}
            </span>
            <div className="flex items-center gap-1">
              <PaginationBtn
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                icon={<ChevronLeft size={13} />}
              />
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={cn(
                    "w-7 h-7 rounded-lg text-xs font-medium transition-all",
                    p === page
                      ? "bg-admin-accent text-white"
                      : "text-white/40 hover:text-white/70 hover:bg-white/[0.06]"
                  )}
                >
                  {p}
                </button>
              ))}
              <PaginationBtn
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                icon={<ChevronRight size={13} />}
              />
            </div>
          </div>
        )}
      </div>

      {/* Edit Role Modal */}
      <AnimatePresence>
        {editRoleModal && (
          <EditRoleModal
            user={editRoleModal}
            onClose={() => setEditRoleModal(null)}
            onSave={(role) => changeRole(editRoleModal.id, role)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Filter Select ─────────────────────────────────────────────

function FilterSelect({
  label, value, onChange, options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] text-white/40 font-semibold uppercase tracking-widest">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-admin-accent/50 transition-all cursor-pointer"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} className="bg-[hsl(226_40%_11%)]">
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
      </div>
    </div>
  );
}

// ── Pagination Button ─────────────────────────────────────────

function PaginationBtn({ onClick, disabled, icon }: { onClick: () => void; disabled: boolean; icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-7 h-7 rounded-lg flex items-center justify-center transition-all",
        disabled
          ? "text-white/20 cursor-not-allowed"
          : "text-white/50 hover:text-white/80 hover:bg-white/[0.06]"
      )}
    >
      {icon}
    </button>
  );
}

// ── Edit Role Modal ───────────────────────────────────────────

const ROLE_OPTIONS: { value: UserRole; label: string; description: string }[] = [
  { value: "etudiant", label: "Étudiant", description: "Accès de base, participation aux événements" },
  { value: "president_club", label: "Président Club", description: "Gestion d'un club et ses événements" },
  { value: "responsable_evenements", label: "Resp. Événements", description: "Coordination des événements universitaires" },
  { value: "doyen", label: "Doyen", description: "Approbation des événements et clubs" },
  { value: "admin", label: "Administrateur", description: "Accès total à la plateforme" },
];

function EditRoleModal({
  user, onClose, onSave,
}: {
  user: AdminUser;
  onClose: () => void;
  onSave: (role: UserRole) => void;
}) {
  const [selected, setSelected] = useState<UserRole>(user.role);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 10 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[hsl(226_38%_10%)] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/[0.06]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <UserAvatar user={user} />
              <div>
                <div className="text-sm font-semibold text-white">{user.name}</div>
                <div className="text-xs text-white/40">{user.email}</div>
              </div>
            </div>
            <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/[0.06] transition-all">
              <X size={14} />
            </button>
          </div>
          <h2 className="text-base font-semibold text-white mt-4">Modifier le rôle</h2>
          <p className="text-xs text-white/40 mt-0.5">Le changement de rôle prend effet immédiatement.</p>
        </div>

        {/* Roles */}
        <div className="px-6 py-4 space-y-2">
          {ROLE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSelected(opt.value)}
              className={cn(
                "w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all",
                selected === opt.value
                  ? "border-admin-accent/50 bg-admin-accent/10"
                  : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]"
              )}
            >
              <div className={cn(
                "w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all",
                selected === opt.value ? "border-admin-accent" : "border-white/20"
              )}>
                {selected === opt.value && <div className="w-2 h-2 rounded-full bg-admin-accent" />}
              </div>
              <div>
                <div className={cn("text-sm font-medium transition-colors", selected === opt.value ? "text-white" : "text-white/70")}>
                  {opt.label}
                </div>
                <div className="text-xs text-white/40 mt-0.5">{opt.description}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/[0.06] flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-white/50 hover:text-white/80 hover:bg-white/[0.06] transition-all">
            Annuler
          </button>
          <button
            onClick={() => onSave(selected)}
            disabled={selected === user.role}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all",
              selected !== user.role
                ? "bg-admin-accent text-white hover:bg-admin-accent/90"
                : "bg-white/[0.06] text-white/30 cursor-not-allowed"
            )}
          >
            Enregistrer
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
