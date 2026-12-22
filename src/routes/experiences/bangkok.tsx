import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/experiences/bangkok")({ head: () => cityHead("bangkok"), component: () => <CityGuideView id="bangkok" /> });
