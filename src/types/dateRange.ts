export interface DateRangeValue {
  from: Date;
  to: Date;
}

export interface DateRangePreset {
  /** i18n-nyckel för knappens text */
  labelKey: string;
  /** Antal dagar bakåt från sista dagen med data */
  days: number;
}
