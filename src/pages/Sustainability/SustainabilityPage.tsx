import PageMeta from "@/components/TailAdminComponents/common/PageMeta"
import PageBreadcrumb from "@/components/TailAdminComponents/common/PageBreadCrumb"
import ComponentCard from "@/components/TailAdminComponents/common/ComponentCard"
import MunicipalityWaterUsageTable from "@/components/sydvatten/municipalities/MunicipalityUsageTable"
import TwoPercentGoal from "@/components/sydvatten/TwoPercentGoal"
import { LAKE_COLORS } from '@/utils/chart'
import { useState } from "react"
import LakeCard from "@/components/sydvatten/LakeCard"
import YearlyElectricityChart from "@/components/sydvatten/electricity/YearlyElectricityChart";
import EnergyPerM3Chart from "@/components/sydvatten/EnergyPerM3Chart";
import { facilityOptions } from "@/utils/facilityOptions";
import ClimateGoalsDemo from "@/components/sydvatten/ClimateGoalsDemo";
import WaterConsumptionChart from "@/components/sydvatten/WaterConsumptionChart"
import { municipalities } from "@/data/municipalities"
import DescriptionOfData from "@/components/sydvatten/DescriptionOfData"


const LAKES = [
  { id: "bolmen", title: "Bolmen",   color: LAKE_COLORS.bolmen },
  { id: "ring",   title: "Ringsjön", color: LAKE_COLORS.ringsjon },
  { id: "vomb",   title: "Vombsjön", color: LAKE_COLORS.vomb },
] as const;

type LakeId = (typeof LAKES)[number]["id"];

const SustainabilityPage = () => {
  const [selected, setSelected] = useState<LakeId>("bolmen");
  const [waterMunicipality, setWaterMunicipality] = useState(municipalities[0].name);
  const lake = LAKES.find((l) => l.id === selected)!;
  return (
    <>
    <div className="nature-background" />
    <div>
      <PageMeta title="Översikt | Sydvatten" description="Översikt över Sydvattens viktigaste nyckeltal och hållbarhetsmål" />
      <PageBreadcrumb pageTitle="Översikt" />
      
      <div className="flex flex-col gap-6">

      {/* Övergripande KPI */}
      <ComponentCard
        title="Klimatmål"
        desc="Exempel på hur Sydvattens hållbarhetsmål kan visualiseras."
      >
        <ClimateGoalsDemo />
        
      </ComponentCard>

      {/* Vattenanvändning */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-1">

        <ComponentCard title="Vattenförbrukning över tid">
          <DescriptionOfData description="Visar hur mycket vatten som levererats till vald kommun, i kubikmeter (m³), per dag, månad eller år. 
          Siffrorna är nettovolymen (inflöde minus utflöde) från Sydvattens flödesmätare. Jämförelsen mot föregående år avser samma period ett år tidigare." />

          <div className="mt-4 mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <label htmlFor="water-municipality" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Välj kommun:
            </label>
            <select
              id="water-municipality"
              value={waterMunicipality}
              onChange={(e) => setWaterMunicipality(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm sm:w-64 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              {municipalities.map((m) => (
                <option key={m.id} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>

          <WaterConsumptionChart municipality={waterMunicipality} />
        </ComponentCard>

        
          <TwoPercentGoal/>
        

      </div>

      
        <MunicipalityWaterUsageTable variant="compact" buttonVariant="nature"/>
      

      {/* Vattentillgång */}
      <ComponentCard
        title="Sjönivåer, temperatur och nederbörd"
        desc="Utvecklingen av vattennivåer, temperatur och nederbörd i Sydvattens vattentäkter."
      >
        <div className="space-y-5">
                {/* Meny */}
                <div
                  role="tablist"
                  aria-label="Välj sjö"
                  className="inline-flex rounded-xl bg-gray-100 p-1 dark:bg-white/5"
                >
                  {LAKES.map((l) => {
                    const active = l.id === selected;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelected(l.id)}
                        className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                          active
                            ? "bg-white text-gray-900 shadow-sm dark:bg-gray-800 dark:text-white/90"
                            : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        }`}
                      >
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />
                        {l.title}
                      </button>
                    );
                  })}
                </div>
        
                
                <LakeCard lake={lake.id} title={lake.title} color={lake.color} compact={true} />
              </div>
      </ComponentCard>


      {/* Energieffektivitet */}
      <YearlyElectricityChart facilities={facilityOptions} />
      <EnergyPerM3Chart />
      
      
    </div>
    </div>
    </>
  )
}

export default SustainabilityPage