import {createFileRoute} from "@tanstack/react-router";
import {TransferLanding,transferHead} from "@/components/transfer-landing";
export const Route=createFileRoute("/es/traslados")({head:()=>transferHead("es"),component:()=> <TransferLanding lang="es"/>});
