import {createFileRoute} from "@tanstack/react-router";
import {EditorialHub,editorialHubHead} from "@/components/editorial-hub";
export const Route=createFileRoute("/blog/")({head:()=>editorialHubHead("en","all"),component:()=> <EditorialHub lang="en" mode="all"/>});
