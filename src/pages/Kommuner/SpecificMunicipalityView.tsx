import DescriptionOfData from '@/components/sydvatten/DescriptionOfData'
import ComponentCard from '@/components/TailAdminComponents/common/ComponentCard'
import PageBreadcrumb from '@/components/TailAdminComponents/common/PageBreadCrumb'
import { useState } from "react"
import { municipalityById } from '@/data/municipalities'
import PopulationTrendChart from '@/components/sydvatten/PopulationTrendChart'
import FlowPeriodChart from '@/components/sydvatten/FlowPeriodChart'
import { nodataDescription } from '@/data/descriptionData'
import DescriptionModalButton from '@/components/descriptionModal/DescriptionModalButton'

const municipalities = Object.values(municipalityById)
  .sort((a, b) => a.name.localeCompare(b.name, "sv"))

const SpecificMunicipalityView = () => {
  const [selectedMunicipality, setSelectedMunicipality] = useState(
    municipalities[0]?.name ?? ""
  )

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-1 md:gap-6">
      <PageBreadcrumb pageTitle='Kommunspecifik data'/>
      <ComponentCard title="Kommunvy - förklaring" >
       <DescriptionOfData description='Varje kommun ska visa olika saker:'/>
            <a href="https://github.com/TeamSydVatten/Frontend/issues/19"
              target="_blank"
            rel="noopener noreferrer">
            Issue - Befolkningsmängdskomponent
            </a>
            <br/>
            <a href="https://github.com/TeamSydVatten/Frontend/issues/20"
              target="_blank"
            rel="noopener noreferrer">
             Issue - Snittförbrukningcomponent
            </a>
       </ComponentCard>
       
      <ComponentCard title="Databeskrivning">
        <DescriptionOfData description='Välj vilken kommun du vill se data för'></DescriptionOfData>
        <div className="mt-3">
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

        <PopulationTrendChart municipality={selectedMunicipality} />
        <FlowPeriodChart municipality={selectedMunicipality} />
      </ComponentCard>
      
      
    
    </div>
  )
}

export default SpecificMunicipalityView