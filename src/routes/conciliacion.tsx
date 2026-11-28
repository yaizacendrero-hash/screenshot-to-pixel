import { createFileRoute } from "@tanstack/react-router";
import { AuditPage, pageHead } from "@/components/budapest/app";
export const Route = createFileRoute("/conciliacion")({
  head: () =>
    pageHead("Conciliación", "Cierres, ajustes e historial de la peluquería canina Budapest."),
  component: AuditPage,
});
