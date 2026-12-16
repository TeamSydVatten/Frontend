export interface Municipality {
  id: string;
  regionCode: string;          
  name: string;
  description: string;
  population: number;          
  totalConsumption: number;    
  waterLoss: number;
  lastfiveyears: Record<number,number>;           
}

export type MunicipalityStats = {
  id: string;
  name: string;
  population: number | null;
  flowByYear: Record<number, number>; // netto, m³/år
  lossByYear: Record<number, number>; // total_neg, m³/år
};
