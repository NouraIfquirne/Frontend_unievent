"use client";

import { PageHeader } from "@/components/shared/page-header";
import { BackButton } from "@/components/shared/back-button";
import { StatCard } from "@/components/shared/stat-card";
import { Calendar, Users, Award, TrendingUp } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const MONTHLY = [
  { month: "Jan", événements: 4, inscriptions: 120 },
  { month: "Fév", événements: 6, inscriptions: 190 },
  { month: "Mar", événements: 8, inscriptions: 245 },
  { month: "Avr", événements: 5, inscriptions: 160 },
  { month: "Mai", événements: 11, inscriptions: 370 },
  { month: "Jun", événements: 9, inscriptions: 295 },
];

const CATEGORIES = [
  { name: "Conférence", value: 12 },
  { name: "Atelier", value: 8 },
  { name: "Compétition", value: 5 },
  { name: "Culturel", value: 6 },
  { name: "Sportif", value: 4 },
  { name: "Autre", value: 3 },
];

const COLORS = ["#4F6FE8", "#8B5CF6", "#EF4444", "#F59E0B", "#10B981", "#6B7280"];

const TOP_CLUBS = [
  { club: "Club Info", events: 12, registrations: 480 },
  { club: "Club Robotique", events: 8, registrations: 320 },
  { club: "Club Culturel", events: 9, registrations: 270 },
  { club: "Club Éco", events: 6, registrations: 190 },
  { club: "Club Sport", events: 5, registrations: 150 },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <BackButton />
      <PageHeader title="Tableau de bord analytique" description="Vue d'ensemble des activités de la plateforme UniEvent." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Événements ce mois" value="11" icon={<Calendar size={20} />} trend={{ value: 22, label: "vs mois dernier" }} />
        <StatCard title="Total inscriptions" value="1 580" icon={<Users size={20} />} trend={{ value: 15, label: "vs mois dernier" }} />
        <StatCard title="Clubs actifs" value="24" icon={<Award size={20} />} trend={{ value: 8, label: "vs mois dernier" }} />
        <StatCard title="Taux de remplissage" value="73%" icon={<TrendingUp size={20} />} trend={{ value: 5, label: "vs mois dernier" }} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-foreground mb-4">Événements & Inscriptions par mois</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MONTHLY}>
              <defs>
                <linearGradient id="gEvents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F6FE8" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4F6FE8" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gReg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="événements" stroke="#4F6FE8" fill="url(#gEvents)" strokeWidth={2} />
              <Area type="monotone" dataKey="inscriptions" stroke="#8B5CF6" fill="url(#gReg)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-foreground mb-4">Répartition par catégorie</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={CATEGORIES} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {CATEGORIES.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {CATEGORIES.map((c, i) => (
              <div key={c.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ background: COLORS[i] }} />
                {c.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-foreground mb-4">Top 5 clubs par activité</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={TOP_CLUBS} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis dataKey="club" type="category" width={100} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="events" name="Événements" fill="#4F6FE8" radius={[0, 4, 4, 0]} />
            <Bar dataKey="registrations" name="Inscriptions" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
