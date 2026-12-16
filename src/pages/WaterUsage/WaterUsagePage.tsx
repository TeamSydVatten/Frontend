import DescriptionOfData from '@/components/sydvatten/DescriptionOfData'
import ComponentCard from '@/components/TailAdminComponents/common/ComponentCard'
import PageBreadcrumb from '@/components/TailAdminComponents/common/PageBreadCrumb'
import { useState } from "react"
import { municipalityById } from '@/data/municipalities'
import PopulationTrendChart from '@/components/sydvatten/PopulationTrendChart'
import FlowPerInhabitantChart from '@/components/sydvatten/FlowPerInhabitantChart'
import MunicipalityWaterUsageTable from '@/components/sydvatten/municipalities/MunicipalityUsageTable'

const municipalities = Object.values(municipalityById)
  .sort((a, b) => a.name.localeCompare(b.name, "sv"))

const WaterUsagePage= () => {
  const [selectedMunicipality, setSelectedMunicipality] = useState(
    municipalities[0]?.name ?? ""
  )

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-1 md:gap-6">
      <PageBreadcrumb pageTitle='Kommunsida för vattenanvändning'/>
      <MunicipalityWaterUsageTable/>

      <ComponentCard title="Befolkning och Vattenanvändning">
        <DescriptionOfData description='Innehåller data för hur de olika kommunernas invånarantal och vattenanvändning har ändrats över tid.'></DescriptionOfData>
        <div className="mt-3 gap-3">

            <label
              htmlFor="municipality-select"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Välj kommun:
            </label>

            <select
            value={selectedMunicipality}
            onChange={(e) => setSelectedMunicipality(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
            {municipalities.map((municipality) => (
            <option key={municipality.id} value={municipality.name}>
            {municipality.name}
            </option>
            ))}
            </select>
        </div>

        <div className="space-y-6">
          <PopulationTrendChart municipality={selectedMunicipality} />
          <FlowPerInhabitantChart municipality={selectedMunicipality} />
        </div>
      </ComponentCard>
      
      
    
    </div>
  )
}

export default WaterUsagePage