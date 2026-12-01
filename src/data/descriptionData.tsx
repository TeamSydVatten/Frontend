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

export const flowPeriodDescription: DataDescription = {
  title: "Vattenflöde över tid",
  description: "Visar nettoflödet till kommunen per dygn för vald period. Medelflödet och den totala volymen räknas om när man byter period i datumväljaren.",
  source: "Mätdata från Sydvattens flödesmätare (P7Flow-filerna för Ringsjöverket och Vombverket). Vilka mätare som hör till kommunen och om de räknas som PLUS eller MINUS kommer från MASTER_Flodesmatare.",
  unit: "Flöde : Liter per sekund (L/s) - Volym : Kubikmeter (m³)",
  calculation: "Nettoflöde = flöde in (PLUS-mätare) minus flöde ut (MINUS-mätare), som dygnsmedel. Total volym = medelflödet per dygn × 86 400 sekunder / 1 000, summerat över perioden.",
}

export const electricityPeriodDescription: DataDescription = {
  title: "Elförbrukning över tid",
  description: "Visar elförbrukningen per dygn för vald period, för alla anläggningar eller den anläggning som är vald i listan.",
  source: "Energidata från Mind Energy (Energy-filerna) för Sydvattens anläggningar.",
  unit: "Kilowattimmar (kWh)",
  calculation: "Elförbrukning per timme och anläggning, summerad per dygn.",
}
