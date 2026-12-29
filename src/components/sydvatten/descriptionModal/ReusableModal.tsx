import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: React.ReactNode
}

const ReusableModal = ({
  open,
  onOpenChange,
  title,
  description,
  children,
}: ModalProps) => {
  return (
    <Dialog
      isOpen={open}
      onOpenChange={onOpenChange}
       className="sm:max-w-4xl max-h-[85vh] overflow-y-auto"
    >
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>

        {description && (
          <DialogDescription>
            {description}
          </DialogDescription>
        )}
      </DialogHeader>

      {children}
    </Dialog>
  )
}

export default ReusableModal