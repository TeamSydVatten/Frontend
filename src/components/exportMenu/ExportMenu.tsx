import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Dropdown } from "@/components/ui/dropdown/Dropdown";
import { ChevronDownIcon, DownloadIcon } from "@/icons";

type ExportFormat = "png" | "csv" | "excel" | "pdf";

interface ExportMenuProps {
  /** Sparar diagrammet som bild. Saknas den visas PNG som "kommer snart". */
  onExportPng?: () => void | Promise<void>;
}

// PNG fungerar, resten är bara knappar tills vidare
const FORMATS: ExportFormat[] = ["png", "csv", "excel", "pdf"];

/** Knappen "Exportera" med en meny för att välja filformat. */
const ExportMenu = ({ onExportPng }: ExportMenuProps) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const handlers: Partial<Record<ExportFormat, ExportMenuProps["onExportPng"]>> = {
    png: onExportPng,
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="dropdown-toggle flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
      >
        <DownloadIcon className="size-4" />
        {t("exportMenu.button")}
        <ChevronDownIcon className="size-4" />
      </button>

      <Dropdown isOpen={open} onClose={() => setOpen(false)} className="w-56 p-2">
        <ul role="menu">
          {FORMATS.map((format) => {
            const handler = handlers[format];
            return (
              <li key={format} role="none">
                <button
                  type="button"
                  role="menuitem"
                  disabled={!handler}
                  onClick={async () => {
                    setOpen(false);
                    await handler?.();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-start text-sm text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-transparent dark:text-gray-300 dark:hover:bg-white/5 dark:disabled:text-gray-500"
                >
                  {t(`exportMenu.formats.${format}`)}
                  {!handler && (
                    <span className="text-theme-xs text-gray-400 dark:text-gray-500">
                      {t("exportMenu.comingSoon")}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </Dropdown>
    </div>
  );
};

export default ExportMenu;
