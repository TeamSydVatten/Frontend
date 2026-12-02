import PageMeta from "@/components/TailAdminComponents/common/PageMeta"
import PageBreadcrumb from "@/components/TailAdminComponents/common/PageBreadCrumb"
import ComponentCard from "@/components/TailAdminComponents/common/ComponentCard"
import MunicipalityWaterUsageTable from "@/components/sydvatten/municipalities/MunicipalityUsageTable"
import { IoLeaf } from "react-icons/io5"
import PfasOverview from "@/components/sydvatten/PfasComponent"

const SustainabilityPage = () => {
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
        SustainabilityOverview
      </ComponentCard>

      {/* Vattenanvändning */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <ComponentCard
          title="Vattenleverans"
          desc="Utvecklingen av vattenleverans över tid."
        >
          WaterConsumptionChart
        </ComponentCard>

        <ComponentCard
          title="Tvåprocentsmålet"
          desc="Uppföljning av målet att minska vattenförbrukningen med 2 % per år."
          icon = {IoLeaf}
        >
          WaterReductionGoal
        </ComponentCard>

      </div>

      
        <MunicipalityWaterUsageTable variant="compact" buttonVariant="nature"/>
      

      {/* Vattentillgång */}
      <ComponentCard
        title="Vattentillgång"
        desc="Utvecklingen av vattennivåer i Sydvattens vattentäkter."
      >
        LakeChart
      </ComponentCard>

      <ComponentCard
        title="Klimat och väderförhållanden"
        desc="Nederbörd och temperatur vid Sydvattens vattentäkter."
      >
        ClimateOverview
      </ComponentCard>

      {/* Energi och produktion */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <ComponentCard
          title="Energiförbrukning"
          desc="Elanvändning vid Sydvattens produktionsanläggningar."
        >
          EnergyConsumptionChart
        </ComponentCard>

        <ComponentCard
          title="Energieffektivitet"
          desc="Energiförbrukning per producerad kubikmeter dricksvatten."
        >
          EnergyEfficiency
        </ComponentCard>

      </div>

      <ComponentCard
        title="Vattenproduktion"
        desc="Produktionsvolymer och utveckling vid Vombverket och Ringsjöverket."
      >
        WaterProductionChart
      </ComponentCard>

      <ComponentCard
        title="Vattenkvalitet"
        desc="Nivåer av PFAS i Råvatten och Dricksvatten från Vombverket, Ringsjöverket, Bolmen"
      >
        PFAS component
        {/* <PfasOverview></PfasOverview> */}
      </ComponentCard>
    </div>
    </div>
    </>
  )
}

export default SustainabilityPage