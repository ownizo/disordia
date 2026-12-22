import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/es/experiences/barcelona")({
  head: () => cityHead("barcelona", "es"),
  component: () => <CityGuideView id="barcelona" lang="es" />,
});
