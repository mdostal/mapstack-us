import type { ActiveLayer } from "@/lib/active-layers";

export type DatasetDomainId =
  | "all"
  | "health-env"
  | "climate-hazards"
  | "safety-civic"
  | "cost-economy"
  | "community-transit";

export interface DatasetDomain {
  id: DatasetDomainId;
  label: string;
  shortLabel: string;
}

export const DATASET_DOMAINS: DatasetDomain[] = [
  { id: "all", label: "All datasets", shortLabel: "All" },
  { id: "health-env", label: "Health & Environment", shortLabel: "Health & Env" },
  { id: "climate-hazards", label: "Climate & Hazards", shortLabel: "Climate" },
  { id: "safety-civic", label: "Safety & Civic", shortLabel: "Safety" },
  { id: "cost-economy", label: "Housing, Cost & Tax", shortLabel: "Cost & Tax" },
  { id: "community-transit", label: "Transit, Parks & Civic", shortLabel: "Community" },
];

export const DATASET_DOMAIN_MAP: Record<string, Exclude<DatasetDomainId, "all">> = {
  // Health & Environment (9)
  allergy: "health-env",
  "measured-grass-pollen": "health-env",
  "care-access": "health-env",
  health: "health-env",
  "food-access": "health-env",
  "air-quality": "health-env",
  superfund: "health-env",
  "environmental-violations": "health-env",
  "tri-facility-density": "health-env",

  // Climate & Hazards (6)
  hazard: "climate-hazards",
  heat: "climate-hazards",
  "winter-cold-burden": "climate-hazards",
  "severe-weather": "climate-hazards",
  drought: "climate-hazards",
  earthquake: "climate-hazards",

  // Safety & Civic (6)
  crime: "safety-civic",
  "hate-crime": "safety-civic",
  "traffic-fatalities": "safety-civic",
  svi: "safety-civic",
  "political-lean": "safety-civic",
  "population-change": "safety-civic",

  // Housing, Cost & Economy (11)
  "cost-of-living": "cost-economy",
  "housing-cost-burden": "cost-economy",
  "housing-inventory": "cost-economy",
  "days-on-market": "cost-economy",
  income: "cost-economy",
  "average-wage": "cost-economy",
  unemployment: "cost-economy",
  "sales-tax": "cost-economy",
  "income-tax": "cost-economy",
  "property-tax": "cost-economy",
  "electricity-cost": "cost-economy",

  // Transit, Parks & Community (9)
  walkability: "community-transit",
  "transit-access": "community-transit",
  parks: "community-transit",
  broadband: "community-transit",
  "broadband-speed": "community-transit",
  "school-spending": "community-transit",
  "library-access": "community-transit",
  "business-density": "community-transit",
  "historic-site-density": "community-transit",
};

export function getDatasetDomain(datasetId: string): Exclude<DatasetDomainId, "all"> {
  return DATASET_DOMAIN_MAP[datasetId] ?? "community-transit";
}

export interface StarterStack {
  id: string;
  label: string;
  description: string;
  layers: ActiveLayer[];
}

export const STARTER_STACKS: StarterStack[] = [
  {
    id: "relocation",
    label: "Relocation check",
    description: "Cost of living + safety + air quality",
    layers: [
      { datasetId: "cost-of-living", layerId: "cost_of_living" },
      { datasetId: "crime", layerId: "violent_crime" },
      { datasetId: "air-quality", layerId: "air_quality_index" },
    ],
  },
  {
    id: "climate",
    label: "Climate & hazards",
    description: "Extreme heat + severe weather + drought",
    layers: [
      { datasetId: "heat", layerId: "extreme_heat_days" },
      { datasetId: "severe-weather", layerId: "severe_weather_frequency" },
      { datasetId: "drought", layerId: "drought_severity" },
    ],
  },
  {
    id: "livability",
    label: "Walkable living",
    description: "Walkability + park access + transit access",
    layers: [
      { datasetId: "walkability", layerId: "walkability" },
      { datasetId: "parks", layerId: "park_access" },
      { datasetId: "transit-access", layerId: "service_level" },
    ],
  },
];
