// ============================================================
// UNIEVENT — Phase 5A: /events/[id] page
// ============================================================

import type { Metadata } from "next";
import { PUBLIC_EVENTS } from "@/lib/public-events-data";
import { EventDetail } from "@/components/events";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return PUBLIC_EVENTS.map((event) => ({ id: event.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = PUBLIC_EVENTS.find((e) => e.id === id);
  return {
    title: event ? `${event.title} — UniEvent` : "Événement — UniEvent",
    description: event?.description,
  };
}

export default async function EventDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <EventDetail eventId={id} />;
}
