import { useMemo } from "react";
import ElectricityPerRecievedWater from "@/components/sydvatten/electricity/ElectricityPerRecievedWater";
import ComponentCard from "@/components/TailAdminComponents/common/ComponentCard";
import { usePowerData } from "@/hooks/usePowerData";
import PageBreadcrumb from "@/components/TailAdminComponents/common/PageBreadCrumb";
import DescriptionModalButton from "@/components/sydvatten/descriptionModal/DescriptionModalButton";
import { electricityMeterDescription } from "@/data/descriptionData";

export const AllaMatare = () => {
  const { rows, loading, error } = usePowerData();

  const stations = useMemo(
    () =>
      [...new Set(rows.map((r) => r.location))].sort((a, b) =>
        a.localeCompare(b, "sv"),
      ),
    [rows],
  );

  if (loading) return <p>Laddar mätstationer...</p>;
  if (error) return <p>Kunde inte hämta data: {error}</p>;

  return (
    <div>
      <PageBreadcrumb pageTitle="Alla mätare"/>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-1">
      
      {stations.map((station) => (
        <ComponentCard key={station} title={station}>
          <ElectricityPerRecievedWater location={station} />
          <DescriptionModalButton data={electricityMeterDescription}/>
        </ComponentCard>
      ))}
    </div>
    
    </div>
  );
};