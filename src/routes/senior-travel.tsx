import {createFileRoute} from "@tanstack/react-router";
import {SeniorHub,seniorHubHead} from "@/components/senior-hub";
export const Route=createFileRoute("/senior-travel")({head:()=>seniorHubHead("en"),component:()=> <SeniorHub lang="en"/>});
