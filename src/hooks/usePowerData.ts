
import { useEffect, useState } from "react";
import { getPowerDaily } from "@/APIservices/power";
import { isoDate } from "@/hooks/useLatestPowerDate";

export interface PowerRow {
  location: string;
  timestamp: string;
  usage: number;
}

let cache: Promise<PowerRow[]> | null = null;

function loadPower(): Promise<PowerRow[]> {
  if (!cache) {
    cache = getPowerDaily("2000-01-01", isoDate(new Date()))
      .then((json) => json.data)
      .catch((err) => {
        cache = null;
        throw err;
      });
  }
  return cache;
}

export function usePowerData() {
  const [rows, setRows] = useState<PowerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadPower()
      .then((r) => !cancelled && setRows(r))
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : "Fel"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  return { rows, loading, error };
}