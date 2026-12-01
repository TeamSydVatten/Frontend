import { useState } from "react"
import Button from "@/components/ui/button/Button"
import { InfoIcon } from "lucide-react"
import ReusableModal from "./ReusableModal"
import type { DataDescription } from "@/types/description"

interface Props {
  data: DataDescription
  variant?: "primary" | "outline" | "yellow"
}

const DescriptionModalButton = ({ data, variant = "primary" }: Props) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <div className="flex justify-end">
        <Button
            size="sm"
            variant={variant}
            onClick={() => setOpen(true)}
            className="bg-blue-400 text-gray-700 hover:bg-blue-500 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
        >
          Dataförklaring
          <InfoIcon size={20} />
        </Button>
      </div>

      <ReusableModal
        open={open}
        onOpenChange={setOpen}
        title={data.title}
        description={data.description}
      >
        <div className="space-y-3">
          {data.source && <p><strong>Datakälla:</strong> {data.source}</p>}
          {data.unit && <p><strong>Enhet:</strong> {data.unit}</p>}
          {data.calculation && <p><strong>Beräkning:</strong> {data.calculation}</p>}

          {data.link1 && (
            <a href={data.link1} target="_blank" rel="noopener noreferrer">
              Datakälla 1 (Länk till datakällan)
            </a>
          )}
          <br/> 
          {data.link2 && (
            <a href={data.link1} target="_blank" rel="noopener noreferrer">
              Datakälla 2 (Länk till datakällan)
            </a>
          )}
          <br/>
          {data.link3 && (
            <a href={data.link1} target="_blank" rel="noopener noreferrer">
              Datakälla 3 (Länk till datakällan)
            </a>
          )}
        </div>
      </ReusableModal>
    </>
  )
}

export default DescriptionModalButton