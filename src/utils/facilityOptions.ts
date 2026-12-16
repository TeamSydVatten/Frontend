import { electricityDataById } from "@/data/electricityData";

// Namn som används i API-data för respektive anläggning
const powerLocations: Record<string, string> = {
  vombverket: "Vombverket",
  ringsjoverket: "Ringsjöverket",
};

export const facilityOptions = Object.values(electricityDataById).map((facility) => ({
  id: facility.id,
  label: facility.name,
  location: powerLocations[facility.id] ?? facility.name,
}));