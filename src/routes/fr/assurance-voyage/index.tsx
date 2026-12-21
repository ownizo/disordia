import {createFileRoute} from "@tanstack/react-router";
import {EditorialHub,editorialHubHead} from "@/components/editorial-hub";
export const Route=createFileRoute("/fr/assurance-voyage/")({head:()=>editorialHubHead("fr","products"),component:()=> <EditorialHub lang="fr" mode="products"/>});
