import {createFileRoute} from "@tanstack/react-router";
import {EditorialHub,editorialHubHead} from "@/components/editorial-hub";
export const Route=createFileRoute("/fr/voyages")({head:()=>editorialHubHead("fr","senior"),component:()=> <EditorialHub lang="fr" mode="senior"/>});
