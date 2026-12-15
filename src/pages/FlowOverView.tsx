import ComponentCard from '@/components/TailAdminComponents/common/ComponentCard'
import DescriptionOfData from '@/components/sydvatten/DescriptionOfData'
import PageBreadcrumb from '@/components/TailAdminComponents/common/PageBreadCrumb'
import VombMap from '@/components/sydvatten/VombMap'
const FlowOverview = () => {
  return (
    <div><PageBreadcrumb pageTitle='Flödesöversikt'/>
    <ComponentCard title="Vombsjön" >
        <DescriptionOfData description='Kartan visar exempel på hur man kan visa olika flödespunkter i en karta. Det går att använda detta på många olika sätt. Exempelvis för att
        visa alla tillgängliga mätplatser'/>
        <p className="mt-3 text-xs text-red-500 dark:text-red-500">
            Innehåller endast MOCKDATA, kan inte användas för att dra slutsatser om faktiskt utveckling. Alla platser är påhittade 
        </p>
        <VombMap/>
        </ComponentCard>
       </div>
  )
}

export default FlowOverview