function Card({ children, className = "" }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-xl border border-border bg-card text-card-foreground ${className}`}>
      {children}
    </div>
  );
}

function CardHeader({ children, className = "" }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex flex-col space-y-1.5 p-6 ${className}`}>
      {children}
    </div>
  );
}

function CardTitle({ children, className = "" }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={`text-lg font-semibold leading-none tracking-tight ${className}`}>
      {children}
    </h3>
  );
}

function CardDescription({ children, className = "" }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={`text-sm text-muted-foreground ${className}`}>
      {children}
    </p>
  );
}

function CardContent({ children, className = "" }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-6 pt-0 ${className}`}>
      {children}
    </div>
  );
}
import {
  Droplets,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  CalendarDays,
} from "lucide-react";

const pfasData = [
  {
    id: 1,
    waterworks: "Vombverket",
    waterType: "Råvatten från Vombsjön",
    date: "15 sep 2025",
    pfas4: 2.2,
    pfas4Display: "2,2",
    pfas21: 8.5,
    pfas21Display: "8,5",
    previousYear: {
      pfas4: 2.6,
      pfas21: 9.1,
    },
  },
  {
    id: 2,
    waterworks: "Vombverket",
    waterType: "Dricksvatten",
    date: "11 nov 2025",
    pfas4: 0.2,
    pfas4Display: "<0,2",
    pfas21: 0.2,
    pfas21Display: "<0,2",
    previousYear: {
      pfas4: 0.4,
      pfas21: 1.3,
    },
  },
  {
    id: 3,
    waterworks: "Ringsjöverket",
    waterType: "Råvatten från Bolmen",
    date: "17 sep 2025",
    pfas4: 1.0,
    pfas4Display: "1,0",
    pfas21: 2.3,
    pfas21Display: "2,3",
    previousYear: {
      pfas4: 1.2,
      pfas21: 3.1,
    },
  },
  {
    id: 4,
    waterworks: "Ringsjöverket",
    waterType: "Dricksvatten",
    date: "17 sep 2025",
    pfas4: 0.85,
    pfas4Display: "0,85",
    pfas21: 1.7,
    pfas21Display: "1,7",
    previousYear: {
      pfas4: 1.1,
      pfas21: 2.4,
    },
  },
  {
    id: 5,
    waterworks: "Ringsjön",
    waterType: "Råvatten",
    date: "18 aug 2025",
    pfas4: 1.5,
    pfas4Display: "1,5",
    pfas21: 3.7,
    pfas21Display: "3,7",
    previousYear: {
      pfas4: 1.8,
      pfas21: 4.5,
    },
  },
];

const limits = {
  pfas4: 4,
  pfas21: 100,
};

const latestMeasurement = pfasData[1];

const highestPfas4 = Math.max(...pfasData.map((item) => item.pfas4));
const highestPfas21 = Math.max(...pfasData.map((item) => item.pfas21));

function formatValue(value: number) {
  return value.toLocaleString("sv-SE", {
    maximumFractionDigits: 2,
  });
}

function StatCard({
  title,
  value,
  unit,
  description,
  icon: Icon,
  variant = "default",
}: {
  title: string;
  value: string;
  unit: string;
  description: string;
  icon: React.ElementType;
  variant?: "default" | "success";
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="mt-2 text-sm text-muted-foreground">{title}</p>

            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-semibold">{value}</span>
              <span className="text-sm text-muted-foreground">{unit}</span>
            </div>

            <p className="mt-2 text-xs text-muted-foreground">
              {description}
            </p>
          </div>

          <div
            className={`rounded-lg p-2 mt-2 ${
              variant === "success"
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-muted text-foreground"
            }`}
          >
            <Icon size={20} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Comparison({
  current,
  previous,
}: {
  current: number;
  previous: number;
}) {
  const difference = ((current - previous) / previous) * 100;
  const improved = difference < 0;

  return (
    <div
      className={`flex items-center gap-1 text-xs font-medium ${
        improved ? "text-green-600" : "text-red-500"
      }`}
    >
      {improved ? (
        <TrendingDown size={14} />
      ) : (
        <TrendingUp size={14} />
      )}

      {Math.abs(difference).toFixed(0)} %
      <span className="font-normal text-muted-foreground">
        jämfört med 2024
      </span>
    </div>
  );
}

function ProgressBar({
  value,
  limit,
}: {
  value: number;
  limit: number;
}) {
  const percentage = (value / limit) * 100;

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{formatValue(value)} ng/l</span>
        <span>{formatValue(percentage)} % av gränsvärdet</span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-green-500"
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function PfasOverview() {
  return (
    <div className="space-y-6 text-foreground">

      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">
            PFAS i dricksvattnet
          </h2>
          <p className="text-sm text-muted-foreground">
            Översikt över PFAS-resultat från 2025
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays size={16} />
          Senaste provtagning: 11 november 2025
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <StatCard
          title="Senaste PFAS4"
          value="<0,2"
          unit="ng/l"
          description="Vombverket – dricksvatten"
          icon={Droplets}
          variant="success"
        />

        <StatCard
          title="Senaste PFAS21"
          value="<0,2"
          unit="ng/l"
          description="Vombverket – dricksvatten"
          icon={Droplets}
          variant="success"
        />

        <StatCard
          title="Högsta PFAS4"
          value={formatValue(highestPfas4)}
          unit="ng/l"
          description={`Gränsvärde: ${limits.pfas4} ng/l`}
          icon={ShieldCheck}
          variant="success"
        />

        <StatCard
          title="Högsta PFAS21"
          value={formatValue(highestPfas21)}
          unit="ng/l"
          description={`Gränsvärde: ${limits.pfas21} ng/l`}
          icon={ShieldCheck}
          variant="success"
        />

      </div>

      {/* Latest measurement */}
      <Card>
        <CardHeader>
          <CardTitle>Senaste mätningen</CardTitle>
          <CardDescription>
            Resultat från {latestMeasurement.waterworks} –{" "}
            {latestMeasurement.waterType}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">

          <div className="grid gap-6 sm:grid-cols-2">

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">PFAS4</span>
                <span className="font-semibold">
                  {latestMeasurement.pfas4Display} ng/l
                </span>
              </div>

              <ProgressBar
                value={latestMeasurement.pfas4}
                limit={limits.pfas4}
              />

              <p className="text-xs text-muted-foreground">
                Gränsvärde: {limits.pfas4} ng/l
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">PFAS21</span>
                <span className="font-semibold">
                  {latestMeasurement.pfas21Display} ng/l
                </span>
              </div>

              <ProgressBar
                value={latestMeasurement.pfas21}
                limit={limits.pfas21}
              />

              <p className="text-xs text-muted-foreground">
                Gränsvärde: {limits.pfas21} ng/l
              </p>
            </div>

          </div>

          <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-800 dark:bg-green-900/20 dark:text-green-400">
            <ShieldCheck size={18} />
            Resultaten ligger under angivna gränsvärden.
          </div>

        </CardContent>
      </Card>

      {/* Year comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Jämförelse med föregående år</CardTitle>
          <CardDescription>
            Förändring i PFAS-halter mellan 2024 och 2025.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-5">

            {pfasData.map((item) => (
              <div
                key={item.id}
                className="space-y-2 border-b border-border pb-4 last:border-0 last:pb-0"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                  <div>
                    <p className="text-sm font-medium">
                      {item.waterworks}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.waterType}
                    </p>
                  </div>

                  <span className="text-xs text-muted-foreground">
                    {item.date}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">

                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">
                      PFAS4
                    </p>

                    <p className="text-sm font-medium">
                      {item.pfas4Display} ng/l
                    </p>

                    <Comparison
                      current={item.pfas4}
                      previous={item.previousYear.pfas4}
                    />
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">
                      PFAS21
                    </p>

                    <p className="text-sm font-medium">
                      {item.pfas21Display} ng/l
                    </p>

                    <Comparison
                      current={item.pfas21}
                      previous={item.previousYear.pfas21}
                    />
                  </div>

                </div>
              </div>
            ))}

          </div>
        </CardContent>
      </Card>

      {/* Measurement table */}
      <Card>
        <CardHeader>
          <CardTitle>Samtliga mätresultat</CardTitle>
          <CardDescription>
            Senaste registrerade mätning per provtagningsplats.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">

              <thead>
                <tr className="border-b border-border text-start text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Vattenverk</th>
                  <th className="pb-3 pr-4 font-medium">Vattentyp</th>
                  <th className="pb-3 pr-4 font-medium">Datum</th>
                  <th className="pb-3 pr-4 font-medium">PFAS4</th>
                  <th className="pb-3 pr-4 font-medium">PFAS21</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>

              <tbody>
                {pfasData.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-border last:border-0 hover:bg-muted/40"
                  >
                    <td className="py-3 pr-4 font-medium">
                      {item.waterworks}
                    </td>

                    <td className="py-3 pr-4 text-muted-foreground">
                      {item.waterType}
                    </td>

                    <td className="py-3 pr-4 whitespace-nowrap">
                      {item.date}
                    </td>

                    <td className="py-3 pr-4">
                      {item.pfas4Display}
                    </td>

                    <td className="py-3 pr-4">
                      {item.pfas21Display}
                    </td>

                    <td className="py-3">
                      <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        Godkänd
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Samtliga värden anges i ng/l. &lt;0,2 innebär att halten
            ligger under rapporteringsgränsen.
          </p>
          
          <p className="mt-4 text-xs text-muted-foreground">
            Alla värden är baserade på Hållbarhetsrapporten 2025 och innehåller ingen riktig data. De är endast avsedda för demonstration och testning.
          </p>
        </CardContent>
      </Card>

    </div>
  );
}