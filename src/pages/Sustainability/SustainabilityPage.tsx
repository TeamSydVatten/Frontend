import PageMeta from "@/components/TailAdminComponents/common/PageMeta"
import PageBreadcrumb from "@/components/TailAdminComponents/common/PageBreadCrumb"
import ComponentCard from "@/components/TailAdminComponents/common/ComponentCard"
import MunicipalityWaterUsageTable from "@/components/sydvatten/municipalities/MunicipalityUsageTable"
import TwoPercentGoal from "@/components/sydvatten/TwoPercentGoal"
import { LAKE_COLORS } from '@/utils/chart'
import { useState } from "react"
import LakeCard from "@/components/sydvatten/LakeCard"
import EnergyEfficiency from "@/components/sydvatten/EnergyEffieciency"
import EnergyConsumptionChart from "@/components/EnergyConsumptionChart"

const LAKES = [
  { id: "bolmen", title: "Bolmen",   color: LAKE_COLORS.bolmen },
  { id: "ring",   title: "Ringsjön", color: LAKE_COLORS.ringsjon },
  { id: "vomb",   title: "Vombsjön", color: LAKE_COLORS.vomb },
] as const;
type LakeId = (typeof LAKES)[number]["id"];
  
const SustainabilityPage = () => {
  const [selected, setSelected] = useState<LakeId>("bolmen");
    const lake = LAKES.find((l) => l.id === selected)!;
  return (
    <>
    <div className="nature-background" />
    <div>
      <PageMeta title="Hållbarhetsöversik | Sydvatten" description="Hållbarhetvy kopplade till olika mål för hållbarhet" />
      <PageBreadcrumb pageTitle='Hållbarhetsöversikt'/>
      
      <div className="flex flex-col gap-6">

      {/* Övergripande KPI */}
      <ComponentCard
        title="Hållbarhetsöversikt"
        desc="Övergripande nyckeltal för Sydvattens hållbarhetsutveckling."
      >
        <p>
          SustainabilityOverview
        </p>
        
      </ComponentCard>

      {/* Vattenanvändning */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <ComponentCard
          title="Vattenleverans"
          desc="Utvecklingen av vattenleverans över tid."
        >
          WaterConsumptionChart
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
      <ComponentCard
          title="Energieffektivitet"
          desc="Energiförbrukning per producerad kubikmeter dricksvatten."
        >
          <EnergyEfficiency />
      </ComponentCard>


      <ComponentCard
          title="Energiförbrukning - EJ FÄRDIG, använder fel data just nu"
          desc="Uppföljning av elanvändning och energieffektivitet i Sydvattens produktionsanläggningar."
        >
         
            
         <EnergyConsumptionChart/>
        </ComponentCard>
      
    </div>
    </div>
    </>
  )
}

export default SustainabilityPage