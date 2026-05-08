import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { EventCategory, EventStatus, EventVisibility } from "@/types";
import { MANAGED_EVENTS, type ManagedEvent, type EventFormData } from "@/lib/events-crud-data";

interface EventsState {
  events: ManagedEvent[];
  addEvent: (form: EventFormData, organizerId: string, organizerName: string, clubName?: string) => ManagedEvent;
  updateEvent: (id: string, form: EventFormData) => void;
  deleteEvent: (id: string) => void;
  getEventsByOrganizer: (organizerId: string) => ManagedEvent[];
}

export const useEventsStore = create<EventsState>()(
  persist(
    (set, get) => ({
      events: MANAGED_EVENTS,

      addEvent: (form, organizerId, organizerName, clubName) => {
        const newEvent: ManagedEvent = {
          id: `ev-${Date.now()}`,
          title: form.title,
          description: form.description,
          longDescription: form.longDescription,
          category: form.category,
          status: "submitted", // always starts as submitted (pending approval)
          visibility: form.visibility,
          startDate: `${form.startDate}T${form.startTime}`,
          endDate: `${form.endDate}T${form.endTime}`,
          isMultiDay: form.startDate !== form.endDate,
          location: form.location,
          building: form.building,
          capacity: form.capacity,
          registeredCount: 0,
          isFree: form.isFree,
          price: form.price,
          coverUrl: form.coverUrl || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
          tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
          speakers: form.speakers,
          organizerId,
          organizerName,
          clubName,
          isHighlight: form.isHighlight,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ events: [newEvent, ...s.events] }));
        return newEvent;
      },

      updateEvent: (id, form) => {
        set((s) => ({
          events: s.events.map((e) =>
            e.id === id
              ? {
                  ...e,
                  ...form,
                  startDate: `${form.startDate}T${form.startTime}`,
                  endDate: `${form.endDate}T${form.endTime}`,
                  tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
                  updatedAt: new Date().toISOString(),
                }
              : e
          ),
        }));
      },

      deleteEvent: (id) => {
        set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
      },

      getEventsByOrganizer: (organizerId) => {
        return get().events.filter((e) => e.organizerId === organizerId);
      },
    }),
    { name: "unievent-events" }
  )
);
