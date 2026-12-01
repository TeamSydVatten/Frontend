import type { DataDescription } from "@/types/description"


//Vi använder hårdkodade värden på dessa just nu. Eftersom API:et inte har stöd för att hämta description atm.

export const productionDescription: DataDescription = {
  title: "Produktion per verk",
  description: "Visar den totala vattenproduktionen per månad. (Mockdata)",
  source: "Excelark för de olika sjöarna, här kan en länk till respektive datakälla finnas.",
  unit: "m³",
  calculation: "Summerad produktion under respektive månad.",
  link: "https://www.sydvatten.se"
}

export const compareProductionPerYearDescription: DataDescription = {
  title: "Årsjämförelse av produktion",
  description: "Historisk jämförelse av produktionen, innehåller just nu mockdata",
  source: "Excelark över produktion från de olika verken",
  unit: "m³",
  calculation: "Summerad produktion under de olika månader",
}