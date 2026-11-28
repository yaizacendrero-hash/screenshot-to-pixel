import { createFileRoute } from "@tanstack/react-router";
import { QuotesPage, pageHead } from "@/components/budapest/app";
export const Route = createFileRoute("/bandeja")({
  head: () =>
    pageHead(
      "Bandeja de solicitudes",
      "Solicitudes y presupuestos de la peluquería canina Budapest.",
    ),
  component: Operation,
});
function Operation() {
  return <QuotesPage operation />;
}
