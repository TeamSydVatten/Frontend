import DescriptionOfData from '@/components/sydvatten/DescriptionOfData'
import LakeCard from '@/components/sydvatten/LakeCard'
import VombMap from '@/components/sydvatten/VombMap'
import ComponentCard from '@/components/TailAdminComponents/common/ComponentCard'
import PageBreadcrumb from '@/components/TailAdminComponents/common/PageBreadCrumb'
import PageMeta from '@/components/TailAdminComponents/common/PageMeta'
import { LAKE_COLORS } from '@/utils/chart'
import { useState } from "react";

const LAKES = [
  { id: "bolmen", title: "Bolmen",   color: LAKE_COLORS.bolmen },
  { id: "ring",   title: "Ringsjön", color: LAKE_COLORS.ringsjon },
  { id: "vomb",   title: "Vombsjön", color: LAKE_COLORS.vomb },
] as const;

type LakeId = (typeof LAKES)[number]["id"];
const LakeMetrics = () => {
  const [selected, setSelected] = useState<LakeId>("bolmen");
  const lake = LAKES.find((l) => l.id === selected)!;
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-1">
    <PageMeta title="Sjönivåer, översikt | Sydvatten" description="Översikt över sjönivåer" />
    <PageBreadcrumb pageTitle="Sjönivåer, översikt" />
    <ComponentCard
      title="Vattennivå, temperatur och nederbörd"
      desc="Översikt över vattennivåer, temperatur och nederbörd vid Sydvattens vattentäkter. Genom att använda datumväljaren kan du se historiska data för olika tidsperioder."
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

        
        <LakeCard lake={lake.id} title={lake.title} color={lake.color} />
      </div>
    </ComponentCard>

    <ComponentCard title="Flödeskarta - Vomb" >
        <DescriptionOfData description='Kartan visar exempel på hur man kan visa olika flödespunkter i en karta. Det går att använda detta på många olika sätt. Exempelvis för att
        visa alla tillgängliga mätplatser'/>
        <p className="mt-3 text-xs text-red-500 dark:text-red-500">
            Innehåller endast MOCKDATA, kan inte användas för att dra slutsatser om faktiskt utveckling. Alla platser är påhittade 
        </p>
        <VombMap/>
      </ComponentCard>

      <ComponentCard title="Flowchart - FlowMap" desc=''>
        <p className="mt-3 text-xs text-red-500 dark:text-red-500">
            Ska innehålla ett flödesdiagram över hur vattnet går
        </p>
      </ComponentCard>
  </div>
  )
}

export default LakeMetrics