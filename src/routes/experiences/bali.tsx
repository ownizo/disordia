import { createFileRoute } from "@tanstack/react-router";
import { CityGuideView } from "@/components/city-guide";
import { cityHead } from "@/lib/city-guides";

export const Route = createFileRoute("/experiences/bali")({ head: () => cityHead("bali"), component: () => <CityGuideView id="bali" /> });
