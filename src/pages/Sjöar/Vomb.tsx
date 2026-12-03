import LakeCard from "@/components/sydvatten/LakeCard"
import { LAKE_COLORS } from "@/utils/chart"
const Vomb = () => {
  return (
    <div><LakeCard lake="vomb" title="Vomb" color={LAKE_COLORS.vomb} /></div>
  )
}

export default Vomb
