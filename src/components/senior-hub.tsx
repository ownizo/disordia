import { EditorialHub,editorialHubHead } from "@/components/editorial-hub";
export const seniorHubHead=(lang:"en"|"es")=>editorialHubHead(lang,"senior");
export function SeniorHub({lang}:{lang:"en"|"es"}){return <EditorialHub lang={lang} mode="senior"/>}
