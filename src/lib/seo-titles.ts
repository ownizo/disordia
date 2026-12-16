// Search-result titles for the guides. The on-page H1 keeps the long joke;
// Google shows about 60 characters, so the <title> leads with the search term.
// " · Disordia" is appended by pageTitle() only when it still fits.
export const SEO_TITLES: Record<string, string> = {
  "vietnam-ha-giang-loop-travel-insurance": "Vietnam Travel Insurance: Ha Giang Loop on a Motorbike",
  "laos-cambodia-backpacking-insurance": "Laos & Cambodia Backpacking Insurance: Read This First",
  "philippines-siargao-island-hopping-insurance": "Philippines Travel Insurance: Siargao, El Nido, Coron",
  "koh-tao-koh-phangan-diving-full-moon": "Koh Tao Diving & Full Moon Party Travel Insurance",
  "indonesia-beyond-bali-nusa-penida-lombok": "Indonesia Travel Insurance: Nusa Penida, Lombok, Gilis",
  "colombia-medellin-backpacking-insurance": "Colombia Backpacking Insurance: Medellín & Cartagena",
  "peru-machu-picchu-altitude-insurance": "Peru Travel Insurance: Machu Picchu and Altitude",
  "guatemala-central-america-backpacking": "Central America Backpacking Insurance: Guatemala & Co",
  "balkans-backpacking-albania-montenegro-bosnia": "Balkans Backpacking Insurance: Albania, Montenegro",
  "new-zealand-adventure-bungee-insurance": "New Zealand Travel Insurance: Bungee, Skydive, ACC",
  "sri-lanka-backpacking-insurance": "Sri Lanka Travel Insurance: Ella, Arugam Bay, Tuk-Tuks",
  "lisbon-madeira-digital-nomads-insurance": "Digital Nomad Insurance for Lisbon and Madeira",
  "chiang-mai-digital-nomads-thailand-dtv": "Chiang Mai Digital Nomads: DTV Visa and Insurance",
  "kuala-lumpur-digital-nomads-malaysia": "Malaysia Digital Nomad Insurance: KL, Penang, DE Rantau",
  "tbilisi-georgia-digital-nomads-insurance": "Georgia Travel Insurance Rule 2026: Tbilisi Nomads",
  "da-nang-digital-nomads-vietnam": "Da Nang Digital Nomad Insurance: 90 Days in Vietnam",
  "trekking-altitude-nepal-patagonia-insurance": "Trekking Insurance: Everest Base Camp, Patagonia",
  "surf-trip-travel-insurance": "Surf Trip Insurance: Reef Cuts, Board Bags, Waves",
  "ski-season-worker-insurance": "Ski Season Worker Insurance: Chalet Hosts & Liftys",
  "van-life-road-trip-insurance": "Van Life & Road Trip Travel Insurance, Explained",
  "volunteering-abroad-insurance": "Volunteering Abroad Insurance: Manual Work Clauses",
  "solo-travel-insurance": "Solo Travel Insurance: Nobody's Holding Your Bag",
  "gap-year-travel-insurance": "Gap Year Travel Insurance: 12 Months, One Backpack",
  "working-holiday-visa-insurance": "Working Holiday Visa Insurance: Australia, NZ, Canada",
  "digital-nomad-insurance-vs-travel-insurance": "Digital Nomad Insurance vs Travel Insurance",
  "phone-laptop-hostel-theft": "Hostel Theft: Is Your Phone and Laptop Covered?",
  "festival-travel-insurance": "Festival Travel Insurance: The Tent Is Not Covered",
  "interrail-backpacking-europe": "Interrail Travel Insurance: Backpacking Europe",
  "travelling-with-mates": "Group Travel Insurance for Trips With Mates",
  "new-york-new-year-2027": "New York New Year 2027: Travel Insurance Guide",
  "london-new-year-2027": "London New Year's Eve 2027: Travel Insurance Guide",
  "paris-new-year-2027": "Paris New Year 2027: Travel Insurance Guide",
  "rome-new-year-2027": "Rome New Year 2027: Travel Insurance Guide",
  "dubai-new-year-2027": "Dubai New Year 2027: Travel Insurance Guide",
  "tokyo-new-year-2027": "Tokyo New Year 2027: Travel Insurance Guide",
  "sydney-new-year-2027": "Sydney New Year's Eve 2027: Travel Insurance Guide",
  "bangkok-new-year-2027": "Bangkok New Year 2027: Travel Insurance Guide",
  "las-vegas-new-year-2027": "Las Vegas New Year 2027: Travel Insurance Guide",
  "barcelona-new-year-2027": "Barcelona New Year 2027: Travel Insurance Guide",
  "bali-new-year-2027": "Bali New Year 2027 and Nyepi: Travel Insurance",
  "cancun-new-year-2027": "Cancún New Year 2027: Travel Insurance Guide",
  "carnival-2027": "Rio Carnival 2027 Dates and Travel Insurance",
  "easter-2027": "Easter 2027 Travel: Dates, Crowds and Insurance",
  "summer-2027": "Summer 2027 in the Mediterranean: Travel Insurance",
  "sporting-events-2027": "2027 Sporting Events: Travel Insurance for Fans",
  "christmas-to-new-year-2027": "Christmas to New Year Travel Insurance 2027",
  "hospitals-with-nicer-tiles": "Hospitals Abroad: What Travel Insurance Pays For",
  "europe-in-july": "Europe in July: Travel Insurance for Heat & Crowds",
  "americas-taco-then-the-bill": "Travel Insurance for the Americas: Medical Bills",
  "medical-limits-and-street-sushi": "Travel Insurance Medical Limits, Explained",
  "thailand-scooters-careful": "Thailand Scooter Travel Insurance: Are You Covered?",
  "brazil-carnival-phone": "Brazil Carnival: Is Your Phone Covered If Stolen?",
  "mexico-beaches-and-the-ice": "Mexico Beach Holiday Travel Insurance Guide",
  "canada-moose-and-the-clinic": "Canada Travel Insurance: Remote Clinics & Costs",
  "morocco-souk-bag": "Morocco Travel Insurance: Theft in the Souks",
  "travel-insurance-australia": "Australia Travel Insurance: Everything Has Teeth",
  "travel-insurance-turkey": "Turkey Travel Insurance: What You Actually Need",
  "travel-insurance-pre-existing-medical-conditions": "Travel Insurance With Pre-Existing Conditions",
  "annual-multi-trip-travel-insurance": "Annual Multi-Trip Travel Insurance, Explained",
  "adventure-sports": "Adventure Sports Travel Insurance: What's Excluded",
  "schengen-travel-insurance-us-citizens": "Schengen Travel Insurance for US Citizens",
  "travel-insurance-brazil": "Brazil Travel Insurance: Carnival, Phones, Hospitals",
  "travel-insurance-south-africa": "South Africa Travel Insurance: Clinics and Costs",
  "travel-insurance-covid-19": "Covid and Travel Insurance: What's Covered",
  "travel-insurance-singapore": "Singapore Travel Insurance: Fines and Hospital Bills",
  "travel-insurance-pregnancy": "Travel Insurance When Pregnant: Flying by Trimester",
  "credit-card-travel-insurance": "Is Credit Card Travel Insurance Enough?",
  "backpacker-travel-insurance": "Backpacker Travel Insurance: Compare 40+ Insurers",
};

// Search-result descriptions where the dek is too long (>160) or too thin (<70).
export const SEO_DESCRIPTIONS: Record<string, string> = {
  "vietnam-ha-giang-loop-travel-insurance":
    "The Ha Giang Loop is Vietnam's backpacker rite of passage. Licences, pillion riding and evacuation: what your travel insurance thinks of you on a bike.",
  "tbilisi-georgia-digital-nomads-insurance":
    "Many passports get a year in Georgia visa-free. Since 1 January 2026 visitors also need travel health insurance. The short version for Tbilisi nomads.",
  "van-life-road-trip-insurance":
    "Campervans in New Zealand, vans in Portugal, road trips across the US. Travel insurance vs vehicle insurance, explained before the gravel road.",
  "phone-laptop-hostel-theft":
    "Gadget limits, unattended-bag exclusions and the police report in a language you don't speak. Read this before the bunk above you checks out early.",
  "cancun-new-year-2027":
    "Cancún for New Year 2027: an all-inclusive, a catamaran and the small print that stayed sober. Medical, theft and cancellation cover, explained.",
  "brazil-carnival-phone":
    "Crowds, heat, joy and a baggage clause that does not dance. How phone theft at Brazil's Carnival works with travel insurance, and what to do first.",
};

const SUFFIX = " · Disordia";

/** Title for <title>: the search title, plus the brand only when it still fits in ~60 characters. */
export function pageTitle(text: string): string {
  return text.length + SUFFIX.length <= 60 ? `${text}${SUFFIX}` : text;
}
