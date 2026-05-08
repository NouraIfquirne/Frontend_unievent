// ============================================================
// UNIEVENT — /events/book/[id]
// Page de réservation / inscription à un événement public
// ============================================================

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PUBLIC_EVENTS } from "@/lib/public-events-data";
import { BookingModal } from "@/components/events/BookingModal";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return PUBLIC_EVENTS.map((event) => ({ id: event.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = PUBLIC_EVENTS.find((e) => e.id === id);

  if (!event) {
    return { title: "Événement introuvable — UniEvent" };
  }

  return {
    title: `Inscription — ${event.title} | UniEvent`,
    description: `Inscrivez-vous à "${event.title}" organisé par ${event.organizerName}.`,
  };
}

export default async function EventBookingPage({ params }: PageProps) {
  const { id } = await params;
  const event = PUBLIC_EVENTS.find((e) => e.id === id);

  if (!event) notFound();

  const isFull = event.registeredCount >= event.capacity;
  const spotsLeft = event.capacity - event.registeredCount;

  return (
    <main className="min-h-screen bg-[#0c0c0f] flex items-center justify-center p-4 sm:p-8">
      <BookingModal event={event} isFull={isFull} spotsLeft={spotsLeft} />
    </main>
  );
}
