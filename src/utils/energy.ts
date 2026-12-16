export const toGWh = (kwh: number) => kwh / 1_000_000;

export function formatGWh(kwh: number, digits = 2) {
  return `${toGWh(kwh).toLocaleString("sv-SE", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })} GWh`;
}