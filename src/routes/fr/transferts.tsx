import {createFileRoute} from "@tanstack/react-router";
import {TransferLanding,transferHead} from "@/components/transfer-landing";
export const Route=createFileRoute("/fr/transferts")({head:()=>transferHead("fr"),component:()=> <TransferLanding lang="fr"/>});
