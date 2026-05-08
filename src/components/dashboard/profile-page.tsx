"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  User, Mail, BookOpen, Building2, Shield,
  Camera, Save, GraduationCap, Star, Calendar,
  CheckCircle2, Edit3, Lock,
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { BackButton } from "@/components/shared/back-button";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ROLE_LABELS, ROLE_COLORS } from "@/lib/utils";

// ── Mock profile stats ─────────────────────────────────────────

const PROFILE_STATS = [
  { label: "Événements créés", value: 12, icon: Calendar },
  { label: "Inscriptions", value: 34, icon: CheckCircle2 },
  { label: "Note moyenne", value: "4.7★", icon: Star },
  { label: "Clubs", value: 3, icon: GraduationCap },
];

const FILIERES = [
  "Génie Informatique",
  "Génie Électrique",
  "Génie Civil",
  "Génie Mécanique",
  "Sciences Mathématiques",
  "Sciences Physiques",
  "Sciences de la Vie",
  "Économie & Gestion",
];

// ── Component ─────────────────────────────────────────────────

export function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    email: user?.email ?? "",
    filiere: user?.filiere ?? "Génie Informatique",
    anneeEtude: user?.anneeEtude ?? 2,
    bio: "Passionné par l'organisation d'événements tech et la vie associative universitaire.",
    phone: "+212 6 00 00 00 00",
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatarUrl ?? null);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarError("Fichier invalide. Choisissez une image (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError("Image trop lourde. Maximum 2 Mo.");
      return;
    }
    setAvatarError(null);
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  function handleSave() {
    if (user) {
      setUser({
        ...user,
        firstName: form.firstName,
        lastName: form.lastName,
        filiere: form.filiere,
        anneeEtude: form.anneeEtude ? Number(form.anneeEtude) : undefined,
        ...(avatarPreview ? { avatarUrl: avatarPreview } : {}),
      });
    }
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 3000);
  }

  const initials = user ? `${user.firstName[0]}${user.lastName[0]}` : "U";

  return (
    <div className="space-y-6 max-w-5xl">
      <BackButton />
      <PageHeader
        title="Mon Profil"
        description="Gérez vos informations personnelles et votre apparence"
      >
        {editing ? (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
              Annuler
            </Button>
            <Button size="sm" onClick={handleSave} className="gap-1.5">
              <Save size={14} />
              Sauvegarder
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="outline" onClick={() => setEditing(true)} className="gap-1.5">
            <Edit3 size={14} />
            Modifier
          </Button>
        )}
      </PageHeader>

      {saved && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 size={15} />
          Profil mis à jour avec succès
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ── Left: Avatar + Stats ── */}
        <div className="space-y-4">
          {/* Avatar Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-card p-6 shadow-card text-center"
          >
            <div className="relative inline-block">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Photo de profil"
                  className="h-24 w-24 mx-auto rounded-full object-cover shadow-lg ring-4 ring-brand-500/30"
                />
              ) : (
                <div className="flex h-24 w-24 mx-auto items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-white text-3xl font-bold shadow-lg">
                  {initials}
                </div>
              )}
              {editing && (
                <label
                  htmlFor="avatar-upload"
                  className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-brand-500 text-white shadow-md hover:bg-brand-600 transition-colors"
                  title="Changer la photo"
                >
                  <Camera size={13} />
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleAvatarChange}
                  />
                </label>
              )}
            </div>
            {editing && avatarError && (
              <p className="mt-2 text-xs text-rose-500">{avatarError}</p>
            )}
            {editing && !avatarError && (
              <p className="mt-2 text-[10px] text-muted-foreground">JPG, PNG, WEBP · max 2 Mo</p>
            )}
            <h2 className="mt-4 text-base font-display font-bold text-foreground">
              {user?.firstName} {user?.lastName}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">{user?.email}</p>
            {user?.role && (
              <span className={cn(
                "inline-flex mt-2 items-center rounded-full px-2.5 py-1 text-xs font-medium",
                ROLE_COLORS[user.role]
              )}>
                {ROLE_LABELS[user.role]}
              </span>
            )}
            {user?.clubName && (
              <p className="text-xs text-muted-foreground mt-2 flex items-center justify-center gap-1">
                <GraduationCap size={12} />
                {user.clubName}
              </p>
            )}
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="rounded-xl border border-border bg-card p-4 shadow-card"
          >
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Statistiques
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {PROFILE_STATS.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-lg bg-muted/40 p-3 text-center"
                >
                  <Icon size={16} className="mx-auto mb-1 text-brand-500" />
                  <p className="text-lg font-display font-bold text-foreground">{value}</p>
                  <p className="text-[10px] text-muted-foreground leading-tight">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Account security */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="rounded-xl border border-border bg-card p-4 shadow-card"
          >
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Sécurité du compte
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-foreground">
                  <Lock size={13} className="text-muted-foreground" />
                  Authentification 2FA
                </span>
                <span className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-medium",
                  user?.twoFactorEnabled
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                )}>
                  {user?.twoFactorEnabled ? "Activé" : "Désactivé"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-foreground">
                  <Shield size={13} className="text-muted-foreground" />
                  Rôle vérifié
                </span>
                <span className="rounded-full px-2 py-0.5 text-[10px] font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                  Oui
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">
                Membre depuis{" "}
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
                  : "jan. 2025"}
              </p>
            </div>
          </motion.div>
        </div>

        {/* ── Right: Edit Form ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-5"
        >
          {/* Personal Info */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-card">
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <User size={15} className="text-brand-500" />
              Informations personnelles
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Prénom</label>
                {editing ? (
                  <Input
                    value={form.firstName}
                    onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                    className="h-9 text-sm"
                  />
                ) : (
                  <p className="text-sm text-foreground py-2">{form.firstName}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Nom</label>
                {editing ? (
                  <Input
                    value={form.lastName}
                    onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                    className="h-9 text-sm"
                  />
                ) : (
                  <p className="text-sm text-foreground py-2">{form.lastName}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Email</label>
                {editing ? (
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    className="h-9 text-sm"
                  />
                ) : (
                  <p className="text-sm text-foreground py-2">{form.email}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Téléphone</label>
                {editing ? (
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className="h-9 text-sm"
                  />
                ) : (
                  <p className="text-sm text-foreground py-2">{form.phone}</p>
                )}
              </div>
            </div>

            {/* Bio */}
            <div className="mt-4 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Biographie</label>
              {editing ? (
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                  rows={3}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                />
              ) : (
                <p className="text-sm text-foreground py-2 leading-relaxed">{form.bio}</p>
              )}
            </div>
          </div>

          {/* Academic Info */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-card">
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <BookOpen size={15} className="text-brand-500" />
              Informations académiques
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Établissement</label>
                <p className="text-sm text-foreground py-2 flex items-center gap-2">
                  <Building2 size={13} className="text-muted-foreground" />
                  FST Settat
                </p>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Filière</label>
                {editing ? (
                  <select
                    value={form.filiere}
                    onChange={(e) => setForm((f) => ({ ...f, filiere: e.target.value }))}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {FILIERES.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm text-foreground py-2">{form.filiere}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Année d'étude</label>
                {editing ? (
                  <select
                    value={form.anneeEtude}
                    onChange={(e) => setForm((f) => ({ ...f, anneeEtude: Number(e.target.value) }))}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {[1, 2, 3, 4, 5].map((y) => (
                      <option key={y} value={y}>Année {y}</option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm text-foreground py-2">Année {form.anneeEtude}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Rôle</label>
                <p className="text-sm text-foreground py-2">
                  {user?.role ? ROLE_LABELS[user.role] : "—"}
                </p>
              </div>
            </div>
          </div>

        </motion.div>
      </div>
    </div>
  );
}
