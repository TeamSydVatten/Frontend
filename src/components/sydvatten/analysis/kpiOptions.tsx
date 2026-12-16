import { IoFlash, IoPeople, IoRainy, IoWater } from "react-icons/io5";
import { MdOutlineWater } from "@/icons";
import type { AnalysisSelection, KpiId, KpiOption } from "@/types/analysis";

export const kpiOptions: KpiOption[] = [
  {
    id: "electricity",
    labelKey: "analysis.kpiSelector.sources.electricity",
    unit: "kWh",
    icon: <IoFlash color="orange"/>,
  },
  {
    id: "waterProduction",
    labelKey: "analysis.kpiSelector.sources.waterProduction",
    unit: "m³",
    icon: <IoWater />,
  },
  {
    id: "precipitation",
    labelKey: "analysis.kpiSelector.sources.precipitation",
    unit: "mm",
    icon: <IoRainy />,
  },
  {
    id: "waterLevel",
    labelKey: "analysis.kpiSelector.sources.waterLevel",
    unit: "m",
    icon: <MdOutlineWater />,
  },
  {
    id: "population",
    labelKey: "analysis.kpiSelector.sources.population",
    unit: "invånare",
    icon: <IoPeople />,
  },
];

export const kpiOptionById = Object.fromEntries(
  kpiOptions.map((option) => [option.id, option]),
) as Record<KpiId, KpiOption>;

export const MAX_SOURCES = 5;

export const historyYearOptions = [1, 2, 3, 4, 5];

export const defaultAnalysisSelection: AnalysisSelection = {
  sources: ["electricity", "waterProduction", "precipitation", "waterLevel", null],
  period: { from: "2025-01-01", to: "2025-12-31" },
  historical: { enabled: true, years: 5 },
};
