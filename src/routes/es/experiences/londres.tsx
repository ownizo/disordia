import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/es/experiences/londres")({
  head: () => cityHead("london", "es"),
  component: () => <CityGuideView id="london" lang="es" />,
});
