import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/es/experiences/rio-de-janeiro")({
  head: () => cityHead("rio-de-janeiro", "es"),
  component: () => <CityGuideView id="rio-de-janeiro" lang="es" />,
});
