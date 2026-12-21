import {createFileRoute} from "@tanstack/react-router";
import {ExperienceGuideHub} from "@/components/experience-editorial";
import {experienceHubHead} from "@/lib/experience-editorial";
export const Route=createFileRoute("/blog/")({head:()=>experienceHubHead("en"),component:()=> <ExperienceGuideHub lang="en"/>});
