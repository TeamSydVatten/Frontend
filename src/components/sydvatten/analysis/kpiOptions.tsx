import { IoFlash, IoPeople, IoRainy, IoWater } from "react-icons/io5";
import { MdOutlineWater } from "@/icons";
import { POWER_LOCATIONS } from "@/APIservices/power";
import { PLANTS } from "@/APIservices/sydvatten";
import { municipalities } from "@/data/municipalities";
import type { AnalysisSelection, AnalysisSource, KpiId, KpiOption, Place } from "@/types/analysis";

// Summan av alla platser. Namnet översätts i placeName nedan.
export const ALL_PLACES = "all";
const all: Place = { id: ALL_PLACES, name: "" };

const byName = (names: string[]) => names.map((name) => ({ id: name, name }));

// Id är sjöns namn i API:et
const LAKES: Place[] = [
  { id: "bolmen", name: "Bolmen" },
  { id: "vomb", name: "Vombsjön" },
  { id: "ring", name: "Ringsjön" },
];

export const kpiOptions: KpiOption[] = [
  {
    id: "electricity",
    labelKey: "analysis.kpiSelector.sources.electricity",
    places: [all, ...byName(POWER_LOCATIONS)],
    unit: "kWh",
    icon: <IoFlash color="orange"/>,
  },
  {
    id: "waterProduction",
    labelKey: "analysis.kpiSelector.sources.waterProduction",
    places: [all, ...byName(PLANTS)],
    unit: "m³",
    icon: <IoWater />,
  },
  {
    id: "precipitation",
    labelKey: "analysis.kpiSelector.sources.precipitation",
    places: LAKES,
    unit: "mm",
    icon: <IoRainy />,
  },
  {
    id: "waterLevel",
    labelKey: "analysis.kpiSelector.sources.waterLevel",
    places: LAKES,
    unit: "m",
    icon: <MdOutlineWater />,
  },
  {
    id: "population",
    labelKey: "analysis.kpiSelector.sources.population",
    places: [all, ...byName(municipalities.map((m) => m.name).sort((a, b) => a.localeCompare(b, "sv")))],
    unit: "invånare",
    icon: <IoPeople />,
  },
];

export const kpiOptionById = Object.fromEntries(
  kpiOptions.map((option) => [option.id, option]),
) as Record<KpiId, KpiOption>;

// Platsens namn, "Alla ..." om det är summan
export function placeName(t: (key: string) => string, kpi: KpiId, place: string) {
  if (place === ALL_PLACES) return t(`analysis.kpiSelector.all.${kpi}`);
  return kpiOptionById[kpi].places.find((p) => p.id === place)?.name ?? place;
}

// Unik nyckel för en vald källa, t.ex. "waterLevel:vomb"
export const sourceKey = (source: AnalysisSource) => `${source.kpi}:${source.place}`;

export const MAX_SOURCES = 5;

export const historyYearOptions = [1, 2, 3, 4, 5];

export const defaultAnalysisSelection: AnalysisSelection = {
  sources: [
    { kpi: "electricity", place: ALL_PLACES },
    { kpi: "waterProduction", place: ALL_PLACES },
    { kpi: "precipitation", place: "bolmen" },
    { kpi: "waterLevel", place: "bolmen" },
    null,
  ],
  period: { from: "2025-01-01", to: "2025-12-31" },
  historical: { enabled: true, years: 5 },
};
