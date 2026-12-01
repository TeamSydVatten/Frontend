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