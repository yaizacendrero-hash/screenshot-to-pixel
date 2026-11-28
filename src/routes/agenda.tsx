import { createFileRoute } from "@tanstack/react-router";
import { AgendaPage, pageHead } from "@/components/budapest/app";
export const Route = createFileRoute("/agenda")({
  head: () => pageHead("Agenda de cuidados", "Los próximos turnos de peluquería canina Budapest."),
  component: AgendaPage,
});
