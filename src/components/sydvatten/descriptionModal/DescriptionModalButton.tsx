import { useState } from "react"
import Button from "@/components/ui/button/Button"
import { InfoIcon } from "lucide-react"
import ReusableModal from "./ReusableModal"
import type { DataDescription } from "@/types/description"

interface Props {
  data: DataDescription
  variant?: "primary" | "outline" | "yellow" | "nature"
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
        <div className="flex flex-col gap-6 md:flex-row">
          {/* Vänster: förklaringar */}
          <div className="min-w-0 flex-1 space-y-3">
            {data.source && <p><strong>Datakälla:</strong> {data.source}</p>}
            {data.unit && <p><strong>Enhet:</strong> {data.unit}</p>}
            {data.calculation && <p><strong>Beräkning:</strong> {data.calculation}</p>}

            {data.link1 && (
              <a href={data.link1} target="_blank" rel="noopener noreferrer" className="block">
                Datakälla 1 (Länk till datakällan)
              </a>
            )}
            {data.link2 && (
              <a href={data.link2} target="_blank" rel="noopener noreferrer" className="block">
                Datakälla 2 (Länk till datakällan)
              </a>
            )}
            {data.link3 && (
              <a href={data.link3} target="_blank" rel="noopener noreferrer" className="block">
                Datakälla 3 (Länk till datakällan)
              </a>
            )}
          </div>

          {/* Höger: bild och beskrivning, kan visa något skoj. Måste inte finnas */}
          {data.pictureURL && (
            <div className="min-w-0 flex-1 space-y-2">
              <strong>{data.pictureDescription}</strong>
              <img
                src={data.pictureURL}
                alt={data.pictureDescription || "Databeskrivning"}
                className="max-h-90 w-full rounded-lg object-contain"
              />
            </div>
          )}
        </div>
      </ReusableModal>
    </>
  )
}

export default DescriptionModalButton