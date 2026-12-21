import { useState } from "react";

interface LevelWarningProps {
  lake: string;        // t.ex. "Bolmen"
  level: number | null; // aktuell nivå
  warningLevel: number; // under detta: varning
  criticalLevel: number; // under detta: kritisk
  unit?: string;        // t.ex. "m"
}

const LevelWarning: React.FC<LevelWarningProps> = ({
  lake,
  level,
  warningLevel,
  criticalLevel,
  unit = "m³/s",
}) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || level === null || level >= warningLevel) return null;

  const critical = level < criticalLevel;

  const styles = critical
    ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200"
    : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200";

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${styles}`}
    >
      <span aria-hidden className="mt-0.5 text-lg">
        {critical ? "⛔" : "⚠️"}
      </span>

      <div className="flex-1 text-sm">
        <p className="font-semibold">
          {critical ? "Kritisk intagsnivå" : "Låg intagsnivå"} i {lake}
        </p>
        <p className="mt-0.5 opacity-90">
          Aktuell inflöde är {level.toLocaleString("sv-SE")} {unit}, under gränsen på{" "}
          {(critical ? criticalLevel : warningLevel).toLocaleString("sv-SE")} {unit}.
        </p>
      </div>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Stäng"
        className="rounded p-1 text-lg leading-none opacity-60 transition hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
};

export default LevelWarning;