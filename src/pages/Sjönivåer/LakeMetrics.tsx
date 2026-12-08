import LakeCard from '@/components/sydvatten/LakeCard'
import { LAKE_COLORS } from '@/utils/chart'

const LakeMetrics = () => {
  return (
    <div>
        <LakeCard lake="bolmen" title="Bolmen" color={LAKE_COLORS.bolmen} />
        <LakeCard lake="ring" title="Ringsjön" color={LAKE_COLORS.ringsjon} />
        <LakeCard lake="vomb" title="Vombsjön" color={LAKE_COLORS.vomb} />

    </div>
  )
}

export default LakeMetrics