import { createFileRoute } from "@tanstack/react-router";
import { DogsPage, pageHead } from "@/components/budapest/app";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Mis perros",
      "El espacio de tus perros en Budapest: sus cuidados, presupuestos y próximos turnos.",
    ),
  component: DogsPage,
});
