export const toolsFr=[
 {slug:"assurance-voyage-par-age",title:"Assurance voyage par âge",description:"60, 70, 80 ans ? Consultez les offres réelles. L'optimisme n'est pas un critère d'éligibilité."},
 {slug:"comparateur-cartes-bancaires",title:"Le match des assurances de cartes bancaires",description:"Deux notices, deux plafonds et aucun logo magique."},
 {slug:"assurance-voyage-obligatoire-par-pays",title:"Assurance obligatoire par destination",description:"Le consulat préfère les attestations à votre sens de l'humour."},
 {slug:"calculateur-budget-voyage",title:"Calculateur de budget voyage",description:"Additions, nuits, repas et marge pour le chaos."},
 {slug:"calendrier-vacances-ponts-2027",title:"Calendrier 2027 : vacances et ponts",description:"Optimisez les jours de congé. Si vous êtes retraité, souriez discrètement."},
 {slug:"checklist-voyage",title:"Checklist de voyage",description:"Tout dans le sac, sauf le stress (en théorie)."},
 {slug:"calculateur-annulation-voyage",title:"Calculateur de montant à assurer en annulation",description:"Ce que vous risquez réellement de perdre si le voyage reste au parking."},
 {slug:"destinations-seniors",title:"Destinations après 50 ans",description:"Choisissez votre rythme, pas le catalogue de clichés."},
 {slug:"simulateur-frais-medicaux",title:"Simulateur indicatif des frais médicaux",description:"Plafond médical, assistance, destination : la calculatrice qu'on préfère ne jamais utiliser."},
];
export const toolFrPath=(slug:string)=>slug==="simulateur-frais-medicaux"?"/fr/"+slug:"/fr/outils-voyage/"+slug;
