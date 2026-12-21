import {createFileRoute} from "@tanstack/react-router";
import {ExperienceGuideHub} from "@/components/experience-editorial";
import {experienceHubHead} from "@/lib/experience-editorial";
export const Route=createFileRoute("/es/blog/")({head:()=>experienceHubHead("es"),component:()=> <ExperienceGuideHub lang="es"/>});
