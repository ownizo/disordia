import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/experiences/barcelona")({ head: () => cityHead("barcelona"), component: () => <CityGuideView id="barcelona" /> });
