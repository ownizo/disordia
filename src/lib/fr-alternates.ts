// The same editorial subject has genuinely equivalent English, Spanish and French pages.
import pairs from "./content/senior-pairs.json";
const hub = {en:"/senior-travel",es:"/es/viajar-sin-edad",fr:"/fr/voyages"};
export const frArticlePair=(path:string)=>[...pairs,hub].find(pair=>[pair.en,pair.es,pair.fr].includes(path));
