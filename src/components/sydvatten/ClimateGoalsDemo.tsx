
// DEMODATA
const GOALS = [
  { title: "Minska elförbrukning per m³", current: 0.42, target: 0.38, unit: "kWh/m³" },
  { title: "Andel förnybar el", current: 85, target: 100, unit: "%" },
  { title: "Minskade utsläpp (index)", current: 78, target: 60, unit: "index" },
] as const;

export default function ClimateGoalsDemo() {
  return (
    <div className="space-y-5">
      
      {GOALS.map((g) => {
        const pct = Math.min(100, (Math.min(g.current, g.target) / Math.max(g.current, g.target)) * 100);
        return (
          <div key={g.title}>
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium text-gray-900 dark:text-white">{g.title}</span>
              <span className="text-gray-500">{g.current} / mål {g.target} {g.unit}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
      <p className="text-xs text-gray-400">
        Visar vad systemet kan presentera när en säker datakälla (t.ex. VA SYD) finns.
      </p>
      <p className="mt-3 text-xs text-red-500 dark:text-red-500">
            Innehåller endast MOCKDATA, kan inte användas för att dra slutsatser om faktiskt utveckling. Alla platser är påhittade 
        </p>
    </div>
  );
}