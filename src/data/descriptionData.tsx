import type { DataDescription } from "@/types/description"

// Texterna är skrivna för hand, API:et har inget stöd för att hämta beskrivningar.
// Varje diagram ska ha en egen förklaring som stämmer med hur siffrorna räknas fram.

const PRODUCTION_SOURCE = "Sydvattens flödesmätare vid Vombverket och Ringsjöverket.";
const DELIVERY_SOURCE = "Sydvattens flödesmätare per kommun.";
const POPULATION_SOURCE = "SCB, folkmängd 31 december respektive år.";
const ELECTRICITY_SOURCE = "Energidata från Mind Energy för Sydvattens anläggningar.";
const PER_INHABITANT_UNIT = "Liter per invånare och dygn (L/inv/dygn)";

/* ---------- Produktion ---------- */

export const productionDescription: DataDescription = {
  title: "Produktion per verk",
  description: "Visar hur mycket dricksvatten varje verk producerar per månad.",
  source: PRODUCTION_SOURCE,
  unit: "Kubikmeter (m³)",
  calculation: "Dygnets medelflöde (l/s) × 86,4 ger m³ per dygn, som summeras per månad. Månader där någon dag saknas visas inte.",
}

export const yearComparisonDescription: DataDescription = {
  title: "Jämför år",
  description: "Visar produktionen månad för månad med en linje per år, för alla verk eller ett valt verk. Senaste året är blått och tidigare år är grå.",
  source: PRODUCTION_SOURCE,
  unit: "Kubikmeter (m³) per månad",
  calculation: "Dygnets medelflöde (l/s) × 86,4 ger m³ per dygn, som summeras per månad. Månader där någon dag saknas visas inte.",
}

export const seasonDescription: DataDescription = {
  title: "Produktion per säsong",
  description: "Visar produktionen per säsong med en stapel per år. Vinter är december–februari, vår mars–maj, sommar juni–augusti och höst september–november.",
  source: PRODUCTION_SOURCE,
  unit: "Kubikmeter (m³) per säsong",
  calculation: "Summan av säsongens tre månader. December räknas till nästa års vinter. Säsonger där någon månad saknas visas inte.",
}

export const productionPerInhabitantDescription: DataDescription = {
  title: "Produktion per invånare",
  description: "Visar hur mycket vatten alla verk producerar per invånare i kommunerna som Sydvatten levererar till, ett värde per månad.",
  source: `Produktion: ${PRODUCTION_SOURCE} Befolkning: ${POPULATION_SOURCE}`,
  unit: PER_INHABITANT_UNIT,
  calculation: "Månadens produktion × 70 % (hushållens andel) / antal dagar / antal invånare. Finns inte befolkningen för ett år används senaste året som finns.",
}

export const deliveryPerInhabitantDescription: DataDescription = {
  title: "Leverans per kommun",
  description: "Jämför hur mycket vatten som levereras per invånare i varje kommun under det valda året.",
  source: `Leverans: ${DELIVERY_SOURCE} Befolkning: ${POPULATION_SOURCE}`,
  unit: PER_INHABITANT_UNIT,
  calculation: "Årets levererade volym × 70 % (hushållens andel) / antal dagar / antal invånare. Finns inte befolkningen för året används senaste året som finns.",
}

export const trendForecastDescription: DataDescription = {
  title: "Trend och prognos",
  description: "Visar vatten per invånare för varje helt år, en trendlinje och en prognos för tre år framåt. Välj produktion för alla verk eller leverans till en kommun.",
  source: `Produktion: ${PRODUCTION_SOURCE} Leverans: ${DELIVERY_SOURCE} Befolkning: ${POPULATION_SOURCE}`,
  unit: PER_INHABITANT_UNIT,
  calculation: "Årets volym × 70 % (hushållens andel) / antal dagar / antal invånare. Trendlinjen är en linjär anpassning till åren. Prognosen bygger på snittet av tidigare års förändring i procent.",
}

/* ---------- Sjöar ---------- */

export const lakeDataDescription: DataDescription = {
  title: "Vattennivå, temperatur och nederbörd",
  description: "Visar vattennivå, temperatur och nederbörd per dygn för den valda sjön.",
  source: "Vattennivå: Sydvattens nivåmätare i sjön. Temperatur och nederbörd: SMHI:s mätstationer nära sjön.",
  unit: "Vattennivå: meter över havet (m ö.h.). Temperatur: grader Celsius (°C). Nederbörd: millimeter (mm).",
  calculation: "Vattennivå och temperatur är dygnets medelvärde. Nederbörd är dygnets summa.",
  link1: "https://www.smhi.se/data/nederbord-och-fuktighet/nederbord",
  link2: "https://www.smhi.se/data/temperatur-och-vind/temperatur/ars--och-manadsstatistik"
}

/* ---------- El ---------- */

export const electricityPeriodDescription: DataDescription = {
  title: "Elförbrukning över tid",
  description: "Visar elförbrukningen per dygn för vald period, för alla anläggningar eller den anläggning som är vald i listan.",
  source: ELECTRICITY_SOURCE,
  unit: "Kilowattimmar (kWh)",
  calculation: "Elförbrukning per timme och anläggning, summerad per dygn.",
}

export const electricityYearlyDescription: DataDescription = {
  title: "Elförbrukning år för år",
  description: "Visar den totala elförbrukningen per år, för alla anläggningar eller den anläggning som är vald i listan.",
  source: ELECTRICITY_SOURCE,
  unit: "Gigawattimmar (GWh), 1 GWh = 1 000 000 kWh",
  calculation: "Elförbrukning per timme och anläggning, summerad per år. Procenten är förändringen mot föregående visade år. Innevarande år är inte komplett och jämförs därför inte.",
}

export const electricityComparisonDescription: DataDescription = {
  title: "Jämför anläggningar",
  description: "Jämför hur mycket el varje anläggning har förbrukat under vald period, med den högsta förbrukningen överst.",
  source: ELECTRICITY_SOURCE,
  unit: "Gigawattimmar (GWh), 1 GWh = 1 000 000 kWh",
  calculation: "Elförbrukningen summerad per anläggning för hela perioden. Anläggningar utan mätningar under perioden visas inte.",
}

export const electricityInsightsDescription: DataDescription = {
  title: "Insikter från energidata",
  description: "Visar om elförbrukningen har ökat, minskat eller varit stabil vid varje anläggning, jämfört med en lika lång period precis innan.",
  source: ELECTRICITY_SOURCE,
  unit: "Procent (%)",
  calculation: "(Periodens förbrukning − föregående periods förbrukning) / föregående periods förbrukning. Minst 5 % räknas som ökning eller minskning. Bara anläggningar med mätningar alla dagar i båda perioderna jämförs.",
}

export const electricityMeterDescription: DataDescription = {
  title: "Elförbrukning per anläggning",
  description: "Visar anläggningens elförbrukning för det senaste dygnet med mätningar och hur den har utvecklats.",
  source: ELECTRICITY_SOURCE,
  unit: "Kilowattimmar (kWh) per dygn",
  calculation: "Elförbrukning per timme, summerad per dygn. Procenten är förändringen mot dygnet innan.",
}

export const energyEfficiencyDescription: DataDescription = {
  title: "Energi per producerad m³ vatten",
  description: "Visar hur mycket el varje verk använder för att producera en kubikmeter vatten, per dygn. Lägre värde betyder effektivare produktion.",
  source: `El: ${ELECTRICITY_SOURCE} Produktion: ${PRODUCTION_SOURCE}`,
  unit: "Kilowattimmar per kubikmeter (kWh/m³)",
  calculation: "Dygnets elförbrukning / dygnets producerade volym. Dygn utan mätning av el eller produktion räknas inte med.",
}

/* ---------- Kommuner ---------- */

export const waterConsumptionDescription: DataDescription = {
  title: "Vattenförbrukning över tid",
  description: "Visar hur mycket vatten som levereras till den valda kommunen per dag, månad eller år.",
  source: DELIVERY_SOURCE,
  unit: "Kubikmeter (m³) per dag, miljoner kubikmeter per månad och år",
  calculation: "Flödet in till kommunen minus flödet ut, summerat per dag, månad eller år.",
}

export const populationDescription: DataDescription = {
  title: "Befolkningsutveckling",
  description: "Visar hur många invånare kommunen har haft varje år.",
  source: POPULATION_SOURCE,
  unit: "Antal invånare",
  calculation: "Folkmängden visas som den är. Genomsnittlig förändring är den årliga procentuella förändringen mellan första och senaste året.",
}

export const municipalityUsageDescription: DataDescription = {
  title: "Vattenleverans per capita",
  description: "Rangordnar kommunerna efter hur mycket vatten som levereras per invånare under det valda året.",
  source: `Leverans: ${DELIVERY_SOURCE} Befolkning: ${POPULATION_SOURCE}`,
  unit: `${PER_INHABITANT_UNIT}. Total leverans i kubikmeter (m³).`,
  calculation: "Årets levererade volym / antal dagar / antal invånare. Här räknas allt levererat vatten, även till verksamheter, så värdet är högre än i diagram som bara räknar hushållens andel. Senaste kända befolkning används för alla år.",
}

export const perInhabitantDescription: DataDescription = {
  title: "Vatten per invånare",
  description: "Visar hur mycket vatten varje invånare i kommunen använder per dygn, ett värde per år. Trendlinjen visar utvecklingen och prognosen visar vart den är på väg. Målet är 100 liter per invånare och dygn år 2040.",
  source: `Flöde: ${DELIVERY_SOURCE} Befolkning: ${POPULATION_SOURCE}`,
  unit: PER_INHABITANT_UNIT,
  calculation: "Årets totala flöde × 70 % (hushållens andel) / antal dagar / antal invånare. Bara hela år räknas. Finns inte befolkningen för ett år används senaste året som finns. Prognosen bygger på snittet av tidigare års förändring.",
}
