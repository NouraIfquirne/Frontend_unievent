"use client";

import Link from "next/link";
import { LogIn, Mail, Lock } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { useAuthForm } from "@/hooks/use-auth-form";
import { loginSchema, type LoginSchema } from "@/lib/validations/auth";
import {
  AuthCard,
  AuthHeader,
  FormField,
  PasswordInput,
  UniEventLogo,
} from "@/components/auth/auth-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const { login, setLoading, isLoading } = useAuthStore();

  const form = useAuthForm<LoginSchema>(loginSchema, {
    email: "",
    password: "",
    rememberMe: false,
  });

  type MockRole = "admin" | "doyen" | "responsable_evenements" | "president_club" | "etudiant";
  const TEST_ACCOUNTS: Record<string, { firstName: string; lastName: string; role: MockRole }> = {
    "admin@fst.ac.ma":    { firstName: "Noura",   lastName: "Admin",     role: "admin" },
    "doyen@fst.ac.ma":    { firstName: "Hassan",  lastName: "Doyen",     role: "doyen" },
    "resp@fst.ac.ma":     { firstName: "Sara",    lastName: "Resp.",     role: "responsable_evenements" },
    "club@fst.ac.ma":     { firstName: "Youssef", lastName: "Club",      role: "president_club" },
    "etudiant@fst.ac.ma": { firstName: "Amina",   lastName: "Etudiante", role: "etudiant" },
  };

  const handleLogin = async (data: LoginSchema) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    const account = TEST_ACCOUNTS[data.email.toLowerCase()];
    const u = account ?? { firstName: "Utilisateur", lastName: "", role: "etudiant" as MockRole };
    login(
      {
        id: "u-" + Date.now(),
        email: data.email,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role,
        twoFactorEnabled: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      "mock-token-123"
    );
    window.location.href = "/dashboard";
  };

  return (
    <div className="w-full max-w-md animate-fade-in">
      <UniEventLogo className="mb-8" />

      <AuthCard>
        <div className="p-8">
          <AuthHeader
            icon={<LogIn className="h-6 w-6 text-primary" />}
            title="Bon retour !"
            subtitle="Connectez-vous à votre espace UniEvent"
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit(handleLogin);
            }}
            noValidate
            className="space-y-5"
          >
            <FormField
              label="Adresse email"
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
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </FormField>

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
                  autoComplete="current-password"
                  placeholder="••••••••"
                />
              </div>
            </FormField>

            <div className="flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={(form.values.rememberMe as boolean) ?? false}
                  onChange={(e) => form.setValue("rememberMe", e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                Se souvenir de moi
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-sm text-primary transition-colors hover:text-primary/80 hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-primary to-brand-400 font-semibold shadow-glow transition-all hover:shadow-glow-lg hover:brightness-110"
              size="lg"
              disabled={form.isSubmitting || isLoading}
            >
              {form.isSubmitting || isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Connexion…
                </span>
              ) : (
                "Se connecter"
              )}
            </Button>
          </form>
        </div>

        <div className="border-t border-border/60 bg-muted/30 px-8 py-4 text-center text-sm text-muted-foreground">
          Pas encore de compte ?{" "}
          <Link
            href="/auth/register"
            className="font-medium text-primary transition-colors hover:underline"
          >
            Créer un compte
          </Link>
        </div>
      </AuthCard>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        FST Settat — Plateforme de gestion des événements universitaires
      </p>

    </div>
  );
}
