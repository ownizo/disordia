import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/experiences/lisbon")({ head: () => cityHead("lisbon"), component: () => <CityGuideView id="lisbon" /> });
