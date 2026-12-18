import {createFileRoute} from "@tanstack/react-router";
import {FrList,frIndexHead} from "@/components/fr-list";
import {guidesFr} from "@/lib/posts-fr";
const title="Guides d’assurance voyage, sarcasme inclus";
const intro="Backpackers de 20, 60 ou 80 ans, nomades, vacanciers et autres optimistes : destinations, santé, bagages, visas et sinistres. Les blagues sont gratuites ; les factures, moins.";
export const Route=createFileRoute("/fr/blog/")({head:()=>frIndexHead("/fr/blog",title,intro,guidesFr,["/blog","/es/blog"]),component:()=> <FrList title={title} intro={intro} items={guidesFr} alternatives={{en:"/blog",es:"/es/blog"}}/>});
