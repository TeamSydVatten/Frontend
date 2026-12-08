import PfasOverview from '@/components/sydvatten/PfasComponent'
import ComponentCard from '@/components/TailAdminComponents/common/ComponentCard'

const WaterQuality = () => {
  return (
    <div>
        <ComponentCard
        title="Vattenkvalitet"
        desc="Nivåer av PFAS i Råvatten och Dricksvatten från Vombverket, Ringsjöverket, Bolmen"
      >
        PFAS component
        <PfasOverview/>
      </ComponentCard>
    </div>
  )
}

export default WaterQuality