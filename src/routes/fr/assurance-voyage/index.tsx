import {createFileRoute} from "@tanstack/react-router";
import {FrList,frIndexHead} from "@/components/fr-list";
import {productsFr} from "@/lib/posts-fr";
const title="Assurance voyage : choisissez votre genre de chaos";
const intro="Étudiant, parent, nomade, aventurier, retraité en sac à dos ? Le prix dépend de votre vrai voyage, pas d'une étiquette.";
export const Route=createFileRoute("/fr/assurance-voyage/")({head:()=>frIndexHead("/fr/assurance-voyage",title,intro,productsFr),component:()=> <FrList title={title} intro={intro} items={productsFr} filter={false}/>});
