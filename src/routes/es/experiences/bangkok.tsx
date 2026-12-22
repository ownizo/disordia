import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/es/experiences/bangkok")({
  head: () => cityHead("bangkok", "es"),
  component: () => <CityGuideView id="bangkok" lang="es" />,
});
