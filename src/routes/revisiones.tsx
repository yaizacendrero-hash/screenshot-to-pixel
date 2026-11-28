import { createFileRoute } from "@tanstack/react-router";
import { ReviewsPage, pageHead } from "@/components/budapest/app";
export const Route = createFileRoute("/revisiones")({
  head: () =>
    pageHead(
      "Control de revisiones",
      "Propuestas y decisiones de revisión de presupuestos de Budapest.",
    ),
  component: ReviewsPage,
});
