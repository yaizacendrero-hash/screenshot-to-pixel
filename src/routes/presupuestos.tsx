import { createFileRoute } from "@tanstack/react-router";
import { QuotesPage, pageHead } from "@/components/budapest/app";
export const Route = createFileRoute("/presupuestos")({
  head: () =>
    pageHead("Mis presupuestos", "Presupuestos desglosados para los cuidados de tus perros."),
  component: QuotesPage,
});
