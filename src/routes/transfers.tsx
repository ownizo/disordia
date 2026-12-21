import {createFileRoute} from "@tanstack/react-router";
import {TransferLanding,transferHead} from "@/components/transfer-landing";
export const Route=createFileRoute("/transfers")({head:()=>transferHead("en"),component:()=> <TransferLanding lang="en"/>});
