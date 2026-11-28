import { createFileRoute } from "@tanstack/react-router";
import { TariffsPage, pageHead } from "@/components/budapest/app";
export const Route = createFileRoute("/tarifas")({
  head: () => pageHead("Tarifas", "Precios, recargos y extras de los servicios de Budapest."),
  component: TariffsPage,
});
