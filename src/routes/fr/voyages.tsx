import {createFileRoute} from "@tanstack/react-router";
import {FrList,frIndexHead} from "@/components/fr-list";
import {seniorFr} from "@/lib/posts-fr";
const title="Voyager après 50 ans : la retraite du réveil, pas du passeport";
const intro="Les backpackers de 60, 70 ou 80 ans n'ont pas besoin de permission. Croisières, itinéraires, séjours au soleil, destinations accessibles et assurances qui correspondent à vos dates et à votre âge.";
export const Route=createFileRoute("/fr/voyages")({head:()=>frIndexHead("/fr/voyages",title,intro,seniorFr,["/senior-travel","/es/viajar-sin-edad"]),component:()=> <FrList title={title} intro={intro} items={seniorFr} alternatives={{en:"/senior-travel",es:"/es/viajar-sin-edad"}}/>});
