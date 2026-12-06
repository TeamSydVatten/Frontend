import LakeCard from "@/components/sydvatten/LakeCard"
import { LAKE_COLORS } from "@/utils/chart"
const Bolmen = () => {
  return (
    <div><LakeCard lake="bolmen" title="Bolmen" color={LAKE_COLORS.bolmen} /></div>
  )
}

export default Bolmen
