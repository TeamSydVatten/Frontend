import { useEffect, useMemo, useState } from "react";
import { IoTrophy } from "react-icons/io5";
import Button from "@/components/ui/button/Button";
import { ArrowDownRight, ArrowUpRight} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { HorizontalSlideIcon } from "@/icons";
import fetchAPI from "@/APIservices/APIClient";
import { municipalities } from "@/data/municipalities";
import DescriptionModalButton from "../../descriptionModal/DescriptionModalButton";
import { municipalityUsageDescription } from "@/data/descriptionData";

type Props = {
  title?: string;
  variant?: "default" | "compact";
  buttonVariant?: "primary" | "nature";
};

const buttonVariants = {
  primary: {
    active: "bg-brand-500 text-white hover:bg-brand-600",
    inactive: "bg-gray-100 text-gray-600 hover:bg-gray-200",
  },
  nature: {
    active: "bg-green-700 text-white hover:bg-green-800",
    inactive: "bg-green-100 text-green-800 hover:bg-green-200",
  },
};

type Row = {
  id: string;
  name: string;
  initials: string;
  avatarClassName: string;
  population: number;
  totalFlow: number; // m³
  days: number;
  prevLpcd: number | null; // liter/person/dygn föregående år
};

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - i);
// Ett år extra bakåt, så äldsta året också har något att jämföra med
const FETCH_FROM_YEAR = YEARS[YEARS.length - 1] - 1;

const AVATAR_CLASSES = [
  "bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400",
  "bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400",
  "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
  "bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400",
  "bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-400",
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function daysBetween(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  return Math.round((end - start) / MS_PER_DAY) + 1;
}

function daysInYear(year: number): number {
  const from = `${year}-01-01`;
  const fullYearEnd = `${year}-12-31`;
  const today = new Date().toISOString().slice(0, 10);
  return daysBetween(from, today < fullYearEnd ? today : fullYearEnd);
}

const litersPerCapitaPerDay = (
  totalFlow: number,
  population: number,
  days: number,
) => Math.round((totalFlow * 1000) / days / population);

const getStatus = (lpcd: number) => {
  if (lpcd < 140)
    return {
      label: "Låg",
      className:
        "bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-500",
    };

  if (lpcd < 180)
    return {
      label: "Medel",
      className:
        "bg-yellow-50 text-yellow-600 dark:bg-yellow-500/15 dark:text-yellow-500",
    };

  return {
    label: "Hög",
    className: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-500",
  };
};

const medalColors: Record<number, string> = {
  1: "text-yellow-500",
  2: "text-gray-400",
  3: "text-orange-700",
};

function PositionBadge({
  position,
  compact,
}: {
  position: number;
  compact: boolean;
}) {
  const color = medalColors[position];

  if (compact) {
    return (
      <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
        {position}
      </span>
    );
  }

  if (color) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <IoTrophy className={`size-5 ${color}`} />
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {position}
        </span>
      </span>
    );
  }

  return (
    <span className="pl-6.5 text-sm text-gray-500 dark:text-gray-400">
      {position}
    </span>
  );
}

// Förändring mot föregående år. Ner = grön pil ner, upp = röd pil upp.
function ChangeBadge({
  lpcd,
  prevLpcd,
}: {
  lpcd: number;
  prevLpcd: number | null;
}) {
  if (!prevLpcd || prevLpcd <= 0) {
    return <span className="text-gray-400 dark:text-gray-500">–</span>;
  }

  const diff = lpcd - prevLpcd; // liter per person och dygn
  const pct = Math.round((diff / prevLpcd) * 1000) / 10;
  const text = `${Math.abs(pct).toLocaleString("sv-SE", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} %`;
  const title = `${prevLpcd} → ${lpcd} liter/person/dygn (${
    diff > 0 ? "+" : ""
  }${diff} l)`;

  if (pct === 0) {
    return (
      <span
        title={title}
        className="font-medium text-gray-500 dark:text-gray-400"
      >
        {text}
      </span>
    );
  }

  const down = pct < 0;
  const Icon = down ? ArrowDownRight : ArrowUpRight;
  const color = down
    ? "text-green-600 dark:text-green-500"
    : "text-red-600 dark:text-red-500";

  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 font-medium ${color}`}
    >
      <Icon className="size-4" />
      {text}
    </span>
  );
}

async function loadAll(): Promise<Record<number, Row[]>> {
  const [populationRes, flowRes] = await Promise.all([
    fetchAPI.getPopulationLatest(),
    fetchAPI.getYearlySum(FETCH_FROM_YEAR, YEARS[0]),
  ]);

  const popByName = new Map<string, number>(
    populationRes.data.map(
      (r) => [
        r.municipality.trim().toUpperCase(),
        r.population,
      ] as [string, number],
    ),
  );

  // kommun -> år -> total (m³)
  const flowByName = new Map<string, Map<number, number>>();
  for (const r of flowRes.data) {
    const key = r.municipality.trim().toUpperCase();
    const years = flowByName.get(key) ?? new Map<number, number>();
    years.set(Number(r.year), Number(r.total_sum));
    flowByName.set(key, years);
  }

  const result: Record<number, Row[]> = {};
  for (const y of YEARS) result[y] = [];

  municipalities.forEach((m, i) => {
    const key = m.name.trim().toUpperCase();
    const population = popByName.get(key);
    const flows = flowByName.get(key);
    if (!population || !flows) return;

    for (const y of YEARS) {
      const total = flows.get(y);
      if (!total || total <= 0) continue;

      // Pågående år är inte komplett -> ingen jämförelse (visas som "–").
      // Samma befolkning (senaste) används för båda åren.
      const prevTotal = flows.get(y - 1);
      const prevLpcd =
        y < CURRENT_YEAR && prevTotal && prevTotal > 0
          ? litersPerCapitaPerDay(prevTotal, population, daysInYear(y - 1))
          : null;

      result[y].push({
        id: m.id,
        name: m.name,
        initials: m.name.slice(0, 2).toUpperCase(),
        avatarClassName: AVATAR_CLASSES[i % AVATAR_CLASSES.length],
        population,
        totalFlow: total,
        days: daysInYear(y),
        prevLpcd,
      });
    }
  });

  return result;
}

let loadAllPromise: Promise<Record<number, Row[]>> | null = null;

function loadAllOnce() {
  if (!loadAllPromise) {
    loadAllPromise = loadAll().catch((err) => {
      loadAllPromise = null;
      throw err;
    });
  }

  return loadAllPromise;
}

export default function MunicipalityWaterUsageTable({
  title = "Vattenleverans per capita",
  variant = "default",
  buttonVariant = "primary",
}: Props) {
  const compact = variant === "compact";
  const buttonStyle = buttonVariants[buttonVariant];
  const [year, setYear] = useState(CURRENT_YEAR - 1);
  const [byYear, setByYear] = useState<Record<number, Row[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ascending, setAscending] = useState(true);

  useEffect(() => {
    let cancelled = false;

    loadAllOnce()
      .then((d) => {
        if (!cancelled) setByYear(d);
      })
      .catch(() => {
        if (!cancelled) setError("Kunde inte hämta data.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const data = byYear[year] ?? [];

  const rows = useMemo(() => {
    const ranked = data
      .map((m) => ({
        ...m,
        lpcd: litersPerCapitaPerDay(m.totalFlow, m.population, m.days),
      }))
      .sort((a, b) => a.lpcd - b.lpcd)
      .map((m, index) => ({ ...m, position: index + 1 }));

    return ascending ? ranked : [...ranked].reverse();
  }, [data, ascending]);

  const headerClass = compact
    ? "py-2 text-start text-[11px] font-medium text-gray-500 dark:text-gray-400"
    : "py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400";

  const cellClass = compact
    ? "py-2 text-xs text-gray-500 dark:text-gray-400"
    : "py-3 text-sm text-gray-500 dark:text-gray-400";

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3 ${
        compact
          ? "px-3 pt-3 pb-2 sm:px-4"
          : "px-4 pt-4 pb-3 sm:px-6"
      }`}
    >
      <div
        className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
          compact ? "mb-3" : "mb-4"
        }`}
      >
        <div>
          <h3
            className={`font-semibold text-gray-800 dark:text-white/90 ${
              compact ? "text-base" : "text-lg"
            }`}
          >
            {title}
          </h3>

          <p
            className={`text-gray-500 dark:text-gray-400 ${
              compact ? "text-xs" : "text-sm"
            }`}
          >
            Liter per person och dygn, {year}
            {year === CURRENT_YEAR && " (pågående år, hittills)"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {YEARS.map((y) => (
            <Button
              key={y}
              size="sm"
              variant={y === year ? "primary" : "outline"}
              className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                y === year ? buttonStyle.active : buttonStyle.inactive
              }`}
              onClick={() => setYear(y)}
            >
              {y}
              {y === CURRENT_YEAR ? "*" : ""}
            </Button>
          ))}

          <Button
            size="sm"
            variant="outline"
            className={`rounded-lg transition-colors ${buttonStyle.inactive}`}
            onClick={() => setAscending((prev) => !prev)}
          >
            {!compact && <HorizontalSlideIcon />}
            {ascending ? "Lägst först" : "Högst först"}
          </Button>

          <DescriptionModalButton data={municipalityUsageDescription} variant={buttonVariant}/>
        </div>
      </div>

      {loading && (
        <div className="py-6 text-sm text-gray-500">Laddar...</div>
      )}

      {error && (
        <div className="py-6 text-sm text-red-500">{error}</div>
      )}

      {!loading && !error && rows.length === 0 && (
        <div className="py-6 text-sm text-gray-500">
          Ingen data för {year}.
        </div>
      )}

      {!loading && !error && rows.length > 0 && (
        <div className="max-w-full overflow-x-auto">
          <Table>
            <TableHeader className="border-y border-gray-100 dark:border-gray-800">
              <TableRow>
                <TableCell isHeader className={headerClass}>
                  Placering
                </TableCell>

                <TableCell isHeader className={headerClass}>
                  Kommun
                </TableCell>

                <TableCell isHeader className={headerClass}>
                  Invånare
                </TableCell>

                <TableCell isHeader className={headerClass}>
                  Total (m³)
                </TableCell>

                <TableCell isHeader className={headerClass}>
                  Liter/person/dygn
                </TableCell>

                <TableCell isHeader className={headerClass}>
                  {compact ? "Ändring (%)" : "Ändring mot föregående år (%)"}
                </TableCell>

                {!compact && (
                  <TableCell isHeader className={headerClass}>
                    Nivå
                  </TableCell>
                )}
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {rows.map((row) => {
                const status = getStatus(row.lpcd);

                return (
                  <TableRow key={row.id}>
                    <TableCell className={cellClass}>
                      <PositionBadge
                        position={row.position}
                        compact={compact}
                      />
                    </TableCell>

                    <TableCell className={cellClass}>
                      <div className="flex items-center gap-2">
                        {!compact && (
                          <span
                            className={`flex size-9 items-center justify-center rounded-full text-xs font-medium ${row.avatarClassName}`}
                          >
                            {row.initials}
                          </span>
                        )}

                        <span
                          className={`font-medium text-gray-800 dark:text-white/90 ${
                            compact ? "text-xs" : "text-sm"
                          }`}
                        >
                          {row.name}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className={cellClass}>
                      {row.population.toLocaleString("sv-SE")}
                    </TableCell>

                    <TableCell className={cellClass}>
                      {Math.round(row.totalFlow).toLocaleString("sv-SE")}
                    </TableCell>

                    <TableCell
                      className={`${cellClass} font-medium text-gray-800 dark:text-white/90`}
                    >
                      {row.lpcd}
                    </TableCell>

                    <TableCell className={cellClass}>
                      <ChangeBadge lpcd={row.lpcd} prevLpcd={row.prevLpcd} />
                    </TableCell>

                    {!compact && (
                      <TableCell className="py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}