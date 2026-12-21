import {createFileRoute} from "@tanstack/react-router";
import {EditorialHub,editorialHubHead} from "@/components/editorial-hub";
export const Route=createFileRoute("/fr/blog/")({head:()=>editorialHubHead("fr","all"),component:()=> <EditorialHub lang="fr" mode="all"/>});
