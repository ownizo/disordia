// Only real equivalents are paired; French-only articles are self-canonical.
const agePairs = [60,70,80].map(age=> ({
 en: "/blog/backpacker-travel-insurance-over-"+age,
 es: "/es/blog/seguro-de-viaje-mochileros-mayores-"+age,
 fr: "/fr/blog/assurance-voyage-backpacker-"+age+"-ans",
}));
export const frArticlePair=(path:string)=>agePairs.find(pair=>Object.values(pair).includes(path));
