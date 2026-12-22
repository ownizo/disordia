import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/experiences/london")({ head: () => cityHead("london"), component: () => <CityGuideView id="london" /> });
