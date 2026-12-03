import DescriptionOfData from '@/components/sydvatten/DescriptionOfData'
import SkaneOverview from '@/components/sydvatten/municipalities/SkaneOverview'
import MunicipalityWaterUsageTable from '@/components/sydvatten/municipalities/MunicipalityUsageTable'
import ComponentCard from '@/components/TailAdminComponents/common/ComponentCard'
import PageBreadcrumb from '@/components/TailAdminComponents/common/PageBreadCrumb'
import PageMeta from '@/components/TailAdminComponents/common/PageMeta'
import DescriptionModalButton from '@/components/descriptionModal/DescriptionModalButton'
import { nodataDescription } from '@/data/descriptionData'

const Kommuner = () => {
  return (
    <div className='grid grid-cols-1 gap-4'>
      <PageMeta title="Översikt Kommuner | Sydvatten" description="Karta med kommuners data" />
      <PageBreadcrumb pageTitle='Kommunöversikt'/>

      <MunicipalityWaterUsageTable/>
      
      <ComponentCard title="Kommuner">
        <SkaneOverview />
        <DescriptionModalButton data={nodataDescription}/>
      </ComponentCard>
      
    </div>
  )
}

export default Kommuner