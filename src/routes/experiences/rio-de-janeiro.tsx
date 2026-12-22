import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/experiences/rio-de-janeiro")({ head: () => cityHead("rio-de-janeiro"), component: () => <CityGuideView id="rio-de-janeiro" /> });
