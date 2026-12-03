import LakeCard from "@/components/sydvatten/LakeCard"
import { LAKE_COLORS } from "@/utils/chart"
const Ringsjon = () => {
  return (
    <div><LakeCard lake="ring" title="Ringsjön" color={LAKE_COLORS.ringsjon} /></div>
  )
}

export default Ringsjon
