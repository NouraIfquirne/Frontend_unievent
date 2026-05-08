// ============================================================
// UNIEVENT — /dashboard/events/edit/[id]
// ============================================================

import type { Metadata } from "next";
import { EditEventHome } from "@/components/events-crud";
import { MANAGED_EVENTS } from "@/lib/events-crud-data";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return MANAGED_EVENTS.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = MANAGED_EVENTS.find((e) => e.id === id);

  return {
    title: event
      ? `Modifier — ${event.title} | UniEvent`
      : "Modifier l'événement — UniEvent",
  };
}

export default async function EditEventPage({ params }: PageProps) {
  const { id } = await params;
  return <EditEventHome eventId={id} />;
}
