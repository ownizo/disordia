import {createFileRoute} from "@tanstack/react-router";
import {EditorialHub,editorialHubHead} from "@/components/editorial-hub";
export const Route=createFileRoute("/es/blog/")({head:()=>editorialHubHead("es","all"),component:()=> <EditorialHub lang="es" mode="all"/>});
