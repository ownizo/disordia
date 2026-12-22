import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/es/experiences/lisboa")({
  head: () => cityHead("lisbon", "es"),
  component: () => <CityGuideView id="lisbon" lang="es" />,
});
