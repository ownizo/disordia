import {createFileRoute} from "@tanstack/react-router";
import {SeniorHub,seniorHubHead} from "@/components/senior-hub";
export const Route=createFileRoute("/es/viajar-sin-edad")({head:()=>seniorHubHead("es"),component:()=> <SeniorHub lang="es"/>});
