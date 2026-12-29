import { useEffect, useState } from "react";
import {
  PLANTS,
  getDailyProduction,
  getPopulation,
  getYearlyDelivery,
} from "@/APIservices/sydvatten";
import type {
  DailyProductionRow,
  PopulationRow,
  YearlyDeliveryRow,
} from "@/types/api";
import ComponentCard from "@/components/TailAdminComponents/common/ComponentCard";
import MunicipalityComparisonChart from "@/components/sydvatten/production/MunicipalityComparisonChart";
import PerInhabitantChart from "@/components/sydvatten/production/PerInhabitantChart";
import ProductionOverTimeChart from "@/components/sydvatten/production/ProductionOverTimeChart";
import SeasonChart from "@/components/sydvatten/production/SeasonChart";
import TrendForecastChart from "@/components/sydvatten/production/TrendForecastChart";
import YearComparisonChart from "@/components/sydvatten/production/YearComparisonChart";
import { ALL_PLANTS, HOUSEHOLD_SHARE, completeYears, monthlyProduction } from "@/utils/production";
import PageMeta from "@/components/TailAdminComponents/common/PageMeta";
import PageBreadcrumb from "@/components/TailAdminComponents/common/PageBreadCrumb";
import DescriptionModalButton from "@/components/sydvatten/descriptionModal/DescriptionModalButton";
import { productionPerInhabitantDescription, productionDescription } from "@/data/descriptionData";
import { ChartPieDonutText } from "@/components/sydvatten/ExampleBarChart";
import EnergyEfficiency from "@/components/sydvatten/EnergyEffieciency";
import ChemicalConsumption from "@/components/sydvatten/ChemicalConsumption";
import { PageIntro, SectionBlock, type SectionInfo } from "@/components/sydvatten/PageSections";
import WaterUsagePic from "@/images/waterUsage.jpg";
import Windmill from "@/images/windmill.jpg";
import SkaneFalt from "@/images/skane-falt.jpg";
import Lake from "@/images/lake.jpg";

// Per invånare räknas bara hushållens del av vattnet
const HOUSEHOLD_NOTE = `räknat på ${Math.round(HOUSEHOLD_SHARE * 100)} % (hushållens andel).`;

// Fetch everything from this date. The API only returns days that have data.
const FROM_DATE = "2000-01-01";

const SECTIONS = [
  {
    id: "produktion",
    title: "Produktion",
    text: "Hur mycket vatten verken producerar, över tid, mellan år och per säsong.",
    image: WaterUsagePic,
  },
  {
    id: "energi",
    title: "Energi",
    text: "Elförbrukning och energi per producerad kubikmeter.",
    image: Windmill,
  },
  {
    id: "leverans",
    title: "Leverans och invånare",
    text: "Vatten per invånare och hur kommunerna jämförs.",
    image: SkaneFalt,
  },
  {
    id: "kemikalier",
    title: "Kemikalier",
    text: "Förbrukning av kemikalier i vattenverken.",
    image: Lake,
  },
] as const satisfies readonly SectionInfo[];

type SectionId = (typeof SECTIONS)[number]["id"];

const sectionOf = (id: SectionId) => SECTIONS.find((s) => s.id === id)!;

interface PageData {
  production: DailyProductionRow[];
  delivery: YearlyDeliveryRow[];
  population: PopulationRow[];
}

export default function ProductionDelivery() {
  const [data, setData] = useState<PageData | null>(null);
  const [error, setError] = useState("");
  const [selectedMunicipality, setSelectedMunicipality] = useState(ALL_PLANTS);

  // All charts use the same data, so it is fetched once for the whole page.
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const thisYear = new Date().getFullYear();

    Promise.all([
      Promise.all(PLANTS.map((plant) => getDailyProduction(plant, FROM_DATE, today))),
      getYearlyDelivery(2000, thisYear),
      getPopulation(),
    ])
      .then(([productionPerPlant, delivery, population]) =>
        setData({ production: productionPerPlant.flat(), delivery, population }),
      )
      .catch((err: Error) =>
        setError(`Kunde inte hämta data. Är API:t igång? (${err.message})`),
      );
  }, []);

  if (error) {
    return <p className="text-sm text-red-500">{error}</p>;
  }

  if (!data) {
    return <p className="text-sm text-gray-500">Laddar...</p>;
  }

  // Production per month, per plant and for all plants together.
  const monthly = {
    [ALL_PLANTS]: monthlyProduction(data.production),
    ...Object.fromEntries(
      PLANTS.map((plant) => [
        plant,
        monthlyProduction(data.production.filter((row) => row.plant === plant)),
      ]),
    ),
  };

  // Only whole years are compared, so a half year does not look like a drop.
  const years = completeYears(monthly[ALL_PLANTS]);
  const municipalities = [...new Set(data.delivery.map((row) => row.municipality))].sort();

  return (
    <div className="space-y-12">
      <PageMeta
        title="Verköversikt | Sydvatten"
        description="Jämförelsevy av produktionen för olika verk"
      />
      <PageBreadcrumb pageTitle="Produktionsöversikt" />

      <PageIntro
        title="Produktion och leverans"
        text="Vattnet som verken producerar, energin och kemikalierna som går åt, och hur mycket som når varje invånare."
        sections={SECTIONS}
      />

      {/* Produktion */}
      <SectionBlock {...sectionOf("produktion")}>
        <ComponentCard title="Produktion per verk" desc="m³ per månad. Bara hela månader visas.">
          <ProductionOverTimeChart monthly={monthly} />
          <DescriptionModalButton data={productionDescription} />
        </ComponentCard>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="min-w-0">
            <ComponentCard
              title="Jämför år"
              desc="Produktion per månad (m³). Senaste året i färg, tidigare år i grått."
            >
              <YearComparisonChart monthly={monthly} />
            </ComponentCard>
          </div>

          <div className="min-w-0">
            <ComponentCard
              title="Produktion per säsong"
              desc="m³ per säsong. Vinter = dec–feb (december räknas till nästa år), vår = mar–maj, sommar = jun–aug, höst = sep–nov. Bara hela säsonger visas."
            >
              <SeasonChart monthly={monthly} />
            </ComponentCard>
          </div>
        </div>
      </SectionBlock>

      {/* Energi */}
      <SectionBlock {...sectionOf("energi")}>
        <ComponentCard title="Elförbrukning per verk" desc="Jämför elförbrukning mellan verken.">
          {/* TODO: byt ut platshållaren mot diagrammet */}
          <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-gray-300 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
            Diagram kommer
          </div>
        </ComponentCard>

        <ComponentCard title="Energi per producerad m³ vatten">
          <EnergyEfficiency />
        </ComponentCard>
      </SectionBlock>

      {/* Leverans och invånare */}
      <SectionBlock {...sectionOf("leverans")}>
        <ComponentCard
          title="Produktion per invånare"
          desc={`Alla verk, delat med befolkningen i kommunerna Sydvatten levererar till. Liter per invånare och dygn, ${HOUSEHOLD_NOTE}`}
        >
          <PerInhabitantChart
            monthlyTotal={monthly[ALL_PLANTS]}
            population={data.population}
            municipalities={municipalities}
          />
          <DescriptionModalButton data={productionPerInhabitantDescription} />
        </ComponentCard>

        <ChartPieDonutText />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-5">
            <ComponentCard
              title="Leverans per kommun"
              desc={`Liter per invånare och dygn, ${HOUSEHOLD_NOTE} Klicka på en kommun för att se dess trend.`}
            >
              <MunicipalityComparisonChart
                delivery={data.delivery}
                population={data.population}
                years={years}
                selected={selectedMunicipality}
                onSelect={setSelectedMunicipality}
              />
            </ComponentCard>
          </div>

          <div className="min-w-0 xl:col-span-7">
            <ComponentCard
              title="Trend och prognos"
              desc={`Hela år, liter per invånare och dygn, ${HOUSEHOLD_NOTE} Tabellen visar befolkningen som används.`}
            >
              <TrendForecastChart
                delivery={data.delivery}
                population={data.population}
                monthlyTotal={monthly[ALL_PLANTS]}
                municipalities={municipalities}
                years={years}
                selected={selectedMunicipality}
                onSelect={setSelectedMunicipality}
              />
            </ComponentCard>
          </div>
        </div>
      </SectionBlock>

      {/* Kemikalier */}
      <SectionBlock {...sectionOf("kemikalier")}>
        <ChemicalConsumption monthly={monthly} />
      </SectionBlock>
    </div>
  );
}
