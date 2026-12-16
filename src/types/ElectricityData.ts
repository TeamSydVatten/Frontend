export type ElectricityData = {
  id: string;
  name: string;
  description: string;
  averageConsumption: number;
  lasthoursOfConsumption: Record<string, number>;
};
export interface FacilityOption {
  id: string;
  label: string;
  location: string; // namnet som används i API-data
}
