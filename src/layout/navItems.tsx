import type { ReactNode } from "react";
import { IoArrowForward, IoBarChart, IoBusiness, IoFlash, IoLeaf, IoMap, IoWater } from "react-icons/io5";

/**
 * Alla sidor i menyn. Används av både sidomenyn (AppSidebar) och startsidans snabblänkar (Home),
 * så lägg till nya sidor här så syns de på båda ställena.
 * Namnen som visas kommer från common.json: sidebar.items.<key>
 */
export type NavItem = {
  name: string;
  key?: string;
  icon: ReactNode;
  path?: string;
  new?: boolean;
  target?: string;
  subItems?: {
    name: string;
    key?: string;
    path: string;
    pro?: boolean;
    new?: boolean;
    target?: string;
  }[];
};

export const navItems: NavItem[] = [
  {
    icon: <IoLeaf/>,
    name: "Sustainability",
    key: "sustainabilityPage",
    path: "/sustainabilityPage"
  },
  
  {
    icon: <IoWater/>,
    name: "Vatten",
    key: "lakes",
    subItems: [
      { name: "Lake Metrics", key: "lakes", path: "/LakeMetrics" },
      { name: "Flöde", key: "flowoverview", path: "/flowoverview"},
      ],
  },
   
  {
    icon: <IoBusiness/>,
    name: "Verk",
    key: "verk",
    path: "/production", 
  },

  

  {
    icon: <IoMap/>,
    name: "Kommuner",
    key: "waterconsumption",
    subItems: [
      { name: "Kartöversikt", key: "waterconsumption", path: "/kommuner" },
      { name: "Specifik Kommun", key: "specificMunicipality", path: "/specificMunicipality" }
    ],
  },

  {
    icon: <IoWater/>,
    name: "Water Quality",
    key: "waterquality",
    path: "/waterquality",
  },
  
  {
    icon: <IoFlash/>,
    name: "El",
    key: "elforbrukning",
    subItems: [
      { name: "Elöversikt", key: "el_oversikt", path: "/elOverview" },
      { name: "Alla mätare", key: "el_alla", path: "/el_alla"}],
  },
  {
    icon: <IoBarChart/>,
    name: "Analysis",
    key: "analysis",
    path: "/analysvy" 
  },
  
];
