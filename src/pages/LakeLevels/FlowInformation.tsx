import ComponentCard from "@/components/TailAdminComponents/common/ComponentCard"
import LevelWarning from "@/components/sydvatten/FlowWarning";

const REGULATION_STATIONS = [
  { lake: "Vombsjön", station: "Högsmölla", river: "Kävlingeån", unit: "m³/s" },
  { lake: "Ringsjön", station: "Forsmöllan", river: "Rönne å", unit: "m³/s" },
] as const;
const FlowInformation = () => {
  return (
    <ComponentCard
      title="Information om regleringsflöden"
      desc="Mätstationer som är relevanta för reglering av sjönivåerna."
    > 
      
      <LevelWarning
          lake={"Exempelmätare"}
          level={1.4}
          warningLevel={1.5}
          criticalLevel={1.3}
        />
      <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
        <p>
          I framtiden är det möjligt att integrera regleringsflöden från SMHI,
          så att flöden vid reglerande mätstationer kan visas tillsammans med
          sjönivåer, temperatur och nederbörd.
        </p>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 text-gray-800 dark:border-gray-800 dark:text-white/90">
                <th className="py-2 pr-4 font-medium">Sjö</th>
                <th className="py-2 pr-4 font-medium">Mätstation</th>
                <th className="py-2 pr-4 font-medium">Vattendrag</th>
                <th className="py-2 font-medium">Flödesenhet</th>
              </tr>
            </thead>
            <tbody>
              {REGULATION_STATIONS.map((s) => (
                <tr key={s.station} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-2 pr-4">{s.lake}</td>
                  <td className="py-2 pr-4">{s.station}</td>
                  <td className="py-2 pr-4">{s.river}</td>
                  <td className="py-2">{s.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-red-500 dark:text-red-500">
          Innehåller endast MOCKDATA. Stationsuppgifterna är fejkdata och kan
          inte användas för att dra slutsatser om faktisk reglering.
        </p>
      </div>
    </ComponentCard>
  )
}

export default FlowInformation