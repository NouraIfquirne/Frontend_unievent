"use client";

import Link from "next/link";
import { UserPlus, Mail, Lock, User, GraduationCap, ChevronRight, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useAuthForm } from "@/hooks/use-auth-form";
import { registerSchema, type RegisterSchema } from "@/lib/validations/auth";
import {
  AuthCard,
  AuthHeader,
  FormField,
  PasswordInput,
  PasswordStrength,
  UniEventLogo,
} from "@/components/auth/auth-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ROLES = [
  {
    value: "etudiant",
    label: "Étudiant",
    description: "Inscrivez-vous à des événements",
    icon: "🎓",
  },
  {
    value: "president_club",
    label: "Président de club",
    description: "Gérez les événements de votre club",
    icon: "🏛️",
  },
  {
    value: "responsable_evenements",
    label: "Responsable événements",
    description: "Supervisez tous les événements",
    icon: "📋",
  },
  {
    value: "doyen",
    label: "Doyen",
    description: "Approbation des réservations",
    icon: "👨‍💼",
  },
] as const;

const FILIERES = [
  "Génie Informatique",
  "Génie Civil",
  "Génie Électrique",
  "Génie Mécanique",
  "Sciences Physiques",
  "Sciences Mathématiques",
  "Biologie",
  "Chimie",
];

const STEP_LABELS = ["Identité", "Rôle", "Sécurité"];

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  const form = useAuthForm<RegisterSchema>(registerSchema, {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const nextStep = () => {
    // Validate current step fields
    if (step === 1) {
      form.touchField("firstName");
      form.touchField("lastName");
      form.touchField("email");
      if (form.errors.firstName || form.errors.lastName || form.errors.email) return;
      if (!form.values.firstName || !form.values.lastName || !form.values.email) return;
    }
    if (step === 2) {
      form.touchField("role");
      if (!form.values.role) return;
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  const { login } = useAuthStore();

  const handleRegister = async (data: RegisterSchema) => {
    await new Promise((r) => setTimeout(r, 1500));
    // Connexion automatique avec le rôle choisi
    login(
      {
        id: "u-" + Date.now(),
        email: data.email as string,
        firstName: data.firstName as string,
        lastName: data.lastName as string,
        role: data.role as "admin" | "doyen" | "responsable_evenements" | "president_club" | "etudiant",
        twoFactorEnabled: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        filiere: data.filiere as string | undefined,
      },
      "mock-token-register"
    );
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="w-full max-w-md animate-fade-in">
        <UniEventLogo className="mb-8" />
        <AuthCard>
          <div className="p-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <span className="text-3xl">✉️</span>
            </div>
            <h2 className="font-display text-xl font-bold text-foreground">
              Vérifiez votre email
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Un email de confirmation a été envoyé à{" "}
              <strong className="text-foreground">{form.values.email as string}</strong>.
              Cliquez sur le lien pour activer votre compte.
            </p>
            <Button asChild className="mt-6 w-full">
              <Link href="/dashboard">Accéder à mon espace</Link>
            </Button>
          </div>
        </AuthCard>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md animate-fade-in">
      <UniEventLogo className="mb-8" />

      <AuthCard>
        <div className="p-8">
          <AuthHeader
            icon={<UserPlus className="h-6 w-6 text-primary" />}
            title="Créer un compte"
            subtitle="Rejoignez la communauté UniEvent FST Settat"
          />

          {/* Step indicator */}
          <div className="mb-7 flex items-center gap-2">
            {STEP_LABELS.map((label, i) => {
              const n = i + 1;
              const active = n === step;
              const done = n < step;
              return (
                <div key={label} className="flex flex-1 items-center gap-2">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-all",
                        done && "bg-primary text-primary-foreground",
                        active && "bg-primary text-primary-foreground ring-4 ring-primary/20",
                        !done && !active && "bg-muted text-muted-foreground"
                      )}
                    >
                      {done ? "✓" : n}
                    </div>
                    <span
                      className={cn(
                        "text-[10px] font-medium",
                        active ? "text-primary" : "text-muted-foreground"
                      )}
                    >
                      {label}
                    </span>
                  </div>
                  {i < STEP_LABELS.length - 1 && (
                    <div
                      className={cn(
                        "mb-4 h-[1px] flex-1 transition-colors",
                        done ? "bg-primary" : "bg-border"
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (step < 3) nextStep();
              else form.handleSubmit(handleRegister);
            }}
            noValidate
            className="space-y-4"
          >
            {/* ── Step 1: Identity ── */}
            {step === 1 && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    label="Prénom"
                    error={form.touched.firstName ? form.errors.firstName : undefined}
                    required
                  >
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Ahmed"
                        value={(form.values.firstName as string) ?? ""}
                        onChange={(e) => form.setValue("firstName", e.target.value)}
                        onBlur={() => form.touchField("firstName")}
                        error={!!(form.touched.firstName && form.errors.firstName)}
                        className="pl-9"
                        autoFocus
                      />
                    </div>
                  </FormField>

                  <FormField
                    label="Nom"
                    error={form.touched.lastName ? form.errors.lastName : undefined}
                    required
                  >
                    <Input
                      placeholder="Benali"
                      value={(form.values.lastName as string) ?? ""}
                      onChange={(e) => form.setValue("lastName", e.target.value)}
                      onBlur={() => form.touchField("lastName")}
                      error={!!(form.touched.lastName && form.errors.lastName)}
                    />
                  </FormField>
                </div>

                <FormField
                  label="Email universitaire"
                  error={form.touched.email ? form.errors.email : undefined}
                  required
                >
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="vous@fst-settat.ac.ma"
                      value={(form.values.email as string) ?? ""}
                      onChange={(e) => form.setValue("email", e.target.value)}
                      onBlur={() => form.touchField("email")}
                      error={!!(form.touched.email && form.errors.email)}
                      className="pl-9"
                    />
                  </div>
                </FormField>
              </div>
            )}

            {/* ── Step 2: Role ── */}
            {step === 2 && (
              <div className="space-y-3 animate-fade-in">
                <p className="text-sm text-muted-foreground">
                  Choisissez votre rôle sur la plateforme
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {ROLES.map((role) => {
                    const selected = form.values.role === role.value;
                    return (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() => form.setValue("role", role.value)}
                        className={cn(
                          "flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-all",
                          selected
                            ? "border-primary bg-accent text-accent-foreground shadow-[0_0_0_2px_hsl(var(--primary)/0.2)]"
                            : "border-border bg-card hover:border-primary/40 hover:bg-accent/40"
                        )}
                      >
                        <span className="text-xl">{role.icon}</span>
                        <span className="text-sm font-semibold">{role.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {role.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {form.touched.role && form.errors.role && (
                  <p className="text-xs text-destructive">{form.errors.role}</p>
                )}

                {form.values.role === "etudiant" && (
                  <div className="space-y-3 animate-fade-in pt-2">
                    <FormField label="Filière" hint="Optionnel">
                      <div className="relative">
                        <GraduationCap className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <select
                          value={(form.values.filiere as string) ?? ""}
                          onChange={(e) => form.setValue("filiere", e.target.value)}
                          className="flex h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="">Sélectionner...</option>
                          {FILIERES.map((f) => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>
                    </FormField>

                    <FormField label="Année d'étude" hint="Optionnel">
                      <div className="flex gap-2">
                        {["1", "2", "3", "4", "5"].map((y) => (
                          <button
                            key={y}
                            type="button"
                            onClick={() => form.setValue("anneeEtude", y)}
                            className={cn(
                              "flex-1 rounded-lg border py-1.5 text-sm font-medium transition-all",
                              form.values.anneeEtude === y
                                ? "border-primary bg-accent text-primary"
                                : "border-border hover:border-primary/40"
                            )}
                          >
                            {y}
                          </button>
                        ))}
                      </div>
                    </FormField>
                  </div>
                )}
              </div>
            )}

            {/* ── Step 3: Security ── */}
            {step === 3 && (
              <div className="space-y-4 animate-fade-in">
                <FormField
                  label="Mot de passe"
                  error={form.touched.password ? form.errors.password : undefined}
                  required
                >
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground z-10" />
                    <PasswordInput
                      value={(form.values.password as string) ?? ""}
                      onChange={(e) => form.setValue("password", e.target.value)}
                      onBlur={() => form.touchField("password")}
                      error={!!(form.touched.password && form.errors.password)}
                      className="pl-9"
                      placeholder="••••••••"
                      autoFocus
                    />
                  </div>
                  <PasswordStrength password={(form.values.password as string) ?? ""} />
                </FormField>

                <FormField
                  label="Confirmer le mot de passe"
                  error={form.touched.confirmPassword ? form.errors.confirmPassword : undefined}
                  required
                >
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground z-10" />
                    <PasswordInput
                      value={(form.values.confirmPassword as string) ?? ""}
                      onChange={(e) => form.setValue("confirmPassword", e.target.value)}
                      onBlur={() => form.touchField("confirmPassword")}
                      error={!!(form.touched.confirmPassword && form.errors.confirmPassword)}
                      className="pl-9"
                      placeholder="••••••••"
                    />
                  </div>
                </FormField>

                <label className="flex cursor-pointer items-start gap-2.5 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={(form.values.acceptTerms as boolean) ?? false}
                    onChange={(e) => form.setValue("acceptTerms", e.target.checked as any)}
                    className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
                  />
                  <span>
                    J'accepte les{" "}
                    <a href="#" className="text-primary hover:underline">
                      conditions d'utilisation
                    </a>{" "}
                    et la{" "}
                    <a href="#" className="text-primary hover:underline">
                      politique de confidentialité
                    </a>
                  </span>
                </label>
                {form.touched.acceptTerms && form.errors.acceptTerms && (
                  <p className="text-xs text-destructive">{form.errors.acceptTerms}</p>
                )}
              </div>
            )}

            {/* Navigation buttons */}
            <div className={cn("flex gap-3 pt-2", step > 1 ? "justify-between" : "justify-end")}>
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => s - 1)}
                  className="gap-1"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Retour
                </Button>
              )}

              <Button
                type="submit"
                className={cn(
                  "gap-1 font-semibold",
                  step === 3
                    ? "flex-1 bg-gradient-to-r from-primary to-brand-400 shadow-glow hover:brightness-110"
                    : ""
                )}
                disabled={form.isSubmitting}
              >
                {form.isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Création…
                  </span>
                ) : step === 3 ? (
                  "Créer mon compte"
                ) : (
                  <>
                    Suivant
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>

        <div className="border-t border-border/60 bg-muted/30 px-8 py-4 text-center text-sm text-muted-foreground">
          Déjà un compte ?{" "}
          <Link
            href="/auth/login"
            className="font-medium text-primary transition-colors hover:underline"
          >
            Se connecter
          </Link>
        </div>
      </AuthCard>
    </div>
  );
}
