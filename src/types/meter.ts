export interface MeterEntry {
  meter_id: string;
  location: string; // versaler, t.ex. "MALMÖ"
  chamber: string | null;
  comment: string | null;
  sign: 1 | -1; // PLUS = 1, MINUS = -1
  valid_from: string | null; // "YYYY-MM-DD", null = alltid giltig bakåt
  valid_to: string | null; // null = fortfarande giltig
}
