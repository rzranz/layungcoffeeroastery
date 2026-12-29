import type { Metadata } from "next";
import { EventBookingClient } from "@/components/events/EventBookingClient";

export const metadata: Metadata = {
  title: "Event & Reservasi Ruang | Layung Coffee Roastery",
  description:
    "Reservasi ruang acara, gathering komunitas, corporate meeting, workshop, nobar, hingga intimate event di Layung Coffee Roastery Jl. Golf Raya No. A3, Arcamanik, Bandung.",
};

export default function EventsPage() {
  return <EventBookingClient />;
}
