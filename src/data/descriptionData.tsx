import type { DataDescription } from "@/types/description"


//Vi använder hårdkodade värden på dessa just nu. Eftersom API:et inte har stöd för att hämta description atm.

export const nodataDescription: DataDescription = {
  title: "Beskrivning av data",
  description: "Här kommen förklaring till vad för data det är. (Mockdata)", //Borde förklara vilka olika datakällor som är kombinerade och hur.
  source: "Vart kommer datan ifrån?",
  unit: "SI-enhet?",
  calculation: "Hur den är uträknad?",
  link1: "https://www.sydvatten.se", //Länk till data, om från publikt API eller liknande.
  pictureURL: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYuNuQGNrw5FQQRfoy4BA3C_XS20k_ZvaNGWSf_ryOkOlgCfY84wSzGXKw&s=10",
  pictureDescription : "Exempelbild"
}


export const productionDescription: DataDescription = {
  title: "Produktion per verk",
  description: "Visar den totala vattenproduktionen per månad. (Mockdata)",
  source: "Excelark för de olika sjöarna, här kan en länk till respektive datakälla finnas.",
  unit: "m³",
  calculation: "Summerad produktion under respektive månad.",
  link1: "https://www.sydvatten.se"
}

export const compareProductionPerYearDescription: DataDescription = {
  title: "Årsjämförelse av produktion",
  description: "Historisk jämförelse av produktionen, innehåller just nu mockdata",
  source: "Excelark över produktion från de olika verken",
  unit: "m³",
  calculation: "Summerad produktion under de olika månader",
}

export const lakeDataDescription: DataDescription = {
  title: "Vattennivå, Temperatur och Nederbörd för utvalda sjöar",
  description: "Historisk data för de olika sjöarna, visas per dag. Temperaturer visas som snitttemperatur per dag.",
  source: "Vattennivå : SGU - Temperatur : SMHI - Nederbörd : SMHI",
  unit: "Vattennivå : Meter över havet - Temperatur : Celsius - Nederbörd : Millimeter",
  calculation: "Vattennivå visar råa värden, Nederbörd och Temperatur visar dygnssnitt",
  link1: "https://www.smhi.se/data/nederbord-och-fuktighet/nederbord",
  link2: "https://www.smhi.se/data/temperatur-och-vind/temperatur/ars--och-manadsstatistik"
}

export const electricityPeriodDescription: DataDescription = {
  title: "Elförbrukning över tid",
  description: "Visar elförbrukningen per dygn för vald period, för alla anläggningar eller den anläggning som är vald i listan.",
  source: "Energidata från Mind Energy (Energy-filerna) för Sydvattens anläggningar.",
  unit: "Kilowattimmar (kWh)",
  calculation: "Elförbrukning per timme och anläggning, summerad per dygn.",
}

export const perInhabitantDescription: DataDescription = {
  title: "Vatten per invånare",
  description: "Visar hur mycket vatten varje invånare i kommunen använder per dygn, ett värde per år. Trendlinjen visar utvecklingen och prognosen visar vart den är på väg. Målet är 100 liter per invånare och dygn år 2040.",
  source: "Flöde: Sydvattens flödesmätare per kommun. Befolkning: SCB, folkmängd 31 december respektive år.",
  unit: "Liter per invånare och dygn (L/inv/dygn)",
  calculation: "Årets totala flöde × 70 % (hushållens andel) / antal dagar / antal invånare. Bara hela år räknas. Finns inte befolkningen för ett år används senaste året som finns. Prognosen bygger på snittet av tidigare års förändring.",
}
