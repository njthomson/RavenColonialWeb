
export const autoUpdateFrequency = 30 * 1000; // 30 seconds
export const autoUpdateStopDuration = 60 * 60 * 1000; // 60 minutes
export const twelveHours = (60 * 60 * 1000) * 12; // 12 hours
export const oneDay = (60 * 60 * 1000) * 24; // 24 hours
export const twoDays = oneDay * 2; // 2 days
export const threeWeeks = oneDay * 21; // 21 days

export enum TopPivot {
  home = 'home',
  find = 'find',
  build = 'build',
  buildAll = 'buildAll',
  about = 'about',
  vis = 'vis',
  sys = 'sys',
  /** Big Site Table */
  table = 'bst',
  login = 'login',
  map = 'map',
  nexus = 'chain',
  ggg = 'ggg',
}

export class RequestError extends Error {
  constructor(
    public statusCode: number,
    public statusText: string,
    public bodyText?: string,
  ) {
    super(`${statusCode}: ${statusText}` + (bodyText ? ` - ${bodyText}` : ''));
    this.name = 'RequestError';
    //console.error(`${statusCode}: ${statusText}` + (bodyText ? `\n\n${bodyText}` : ''));
  }
}

/** A dictionary of string cargo name to a count numeric value */
export type Cargo = Record<string, number>;

export interface ProjectRefLite {
  buildId: string;
  buildName: string;
  buildType: string
  systemName: string;
  isPrimaryPort: boolean;
  isMock?: boolean;
  complete: boolean;
}

export interface ProjectRefComplete extends ProjectRefLite {
  marketId: number;
}

export interface ProjectRef extends ProjectRefComplete {
  systemAddress: number;
  starPos: number[];

  bodyNum?: number;
  bodyName?: string;

  architectName?: string;
  factionName?: string;
  discordLink?: string;
  timeDue?: string;
  timeCompleted?: string;
  maxNeed: number;
  notes?: string;
  protect?: boolean;

  /** @deprecated */
  bodyType?: BodyType;
  /** @deprecated */
  bodyFeatures?: BodyFeature[];
  /** @deprecated */
  systemFeatures?: SystemFeature[];
  /** @deprecated */
  reserveLevel?: ReserveLevel;
}

export type ReserveLevel = 'depleted' | 'low' | 'common' | 'major' | 'pristine';

export enum BodyFeature {
  bio = 'bio',
  geo = 'geo',
  volcanism = 'volcanism',
  rings = 'rings',
  terraformable = 'terraformable',
  tidal = 'tidal',
  landable = 'landable',
  atmosphere = 'atmosphere',
}

export const mapBodyFeature = {
  bio: 'Bio signals',
  geo: 'Geo signals',
  volcanism: 'Volcanism',
  rings: 'Rings',
  terraformable: 'Terraformable',
  tidal: 'Tidally locked',
  landable: 'Landable',
  atmosphere: 'Atmosphere',
}

export enum SystemFeature {
  blackHole = 'blackHole',
  whiteDwarf = 'whiteDwarf',
  neutronStar = 'neutronStar',
}

export type BodyType =
  | 'remnant'
  | 'star'
  | 'elw'
  | 'ww'
  | 'ammonia'
  | 'gg'
  | 'hmc' // 'High Metal Content' OR 'Metal Rich'
  | 'rockyice'
  | 'rocky'
  | 'icy'
  // | 'asteroid'
  ;

export const mapBodyTypeNames: Record<BodyType, string> = {
  'remnant': 'Black hole, white dwarf or neutron star',
  'star': 'Any other star type',
  'elw': 'Earth-Like World',
  'ww': 'Water World',
  'ammonia': 'Ammonia World',
  'gg': 'Gas Giant',
  'hmc': 'High Metal Content or Metal-rich body',
  'rockyice': 'Rocky Ice World',
  'rocky': 'Rocky body',
  'icy': 'Icy body',
  // 'asteroid': 'Asteroid Belt',
};

export const mapReserveLevel: Record<string, string> = {
  'depleted': 'Depleted',
  'low': 'Low',
  'common': 'Common',
  'major': 'Major',
  'pristine': 'Pristine',
};

export const fc_loading = 'fc_loading';

export interface CreateProject extends ProjectRef {
  commodities: Record<string, number>;
  commanders?: Record<string, string[]>;
  prepBuilds?: Record<string, number>;
}

export interface Project extends ProjectRef {
  timestamp: string;
  sumNeed: number;
  commanders: Record<string, string[]>;
  commodities: Record<string, number>;
  ready: string[];
  linkedFC: ProjectFC[];
  prepBuilds?: Record<string, number>;
}

export interface ProjectFC {
  marketId: number;
  name: string;
  displayName: string;
  assign: string[];
  sales?: MarketOrder[];
  purchases?: MarketOrder[];
  lastRefresh?: string;
}

export interface CmdrShip {
  cmdr: string,
  name: string;
  type: string;
  time: string;
  maxCargo: number;
  cargo: Cargo;
}

export interface SupplyStatsSummary {
  buildId: string;
  totalCargo: number;
  totalDeliveries: number;
  start: string;
  end: string;
  cmdrs: Record<string, number>;
  stats: SupplyStats[],
}

export interface SupplyStats {
  time: string;
  countCargo: number;
  countDeliveries: number;
  cmdrs: Record<string, number>;
}

export interface CmdrView {
  displayName: string;
}

export interface CmdrPatch {
  displayName: string;
}

export interface CmdrSummary {
  primaryId?: string;
  projects: Project[];
}

export interface GlobalStats {
  timeStamp: string;
  activeProjects: number;
  completeProjects: number;
  commanders: number;
  fleetCarriers: number;
  countDeliveriesEver: number;
  totalDeliveredEver: number;
  countDeliveries7d: number;
  totalDelivered7d: number;
  topContributors7d: Record<string, number>;
  topHelpers7d: Record<string, number>;
  totalArchitects: number;
  totalPlannedSystems: number;
  topArchitects: Record<string, number>;
  topSystemScores: Record<number, Record<string, string>>;
  topSystemPops: Record<number, Record<string, string>>;
  topSystemRatios: Record<number, Record<string, string>>;
  topSystemEffects: Record<string, Record<number, Record<string, string>>>;
}

export interface QueryProject {
  systemName: string
};

export interface TopState {
  pivot: TopPivot;
  query?: QueryProject | undefined;
  buildId?: string | undefined;
  proj?: Project | undefined;
}

export interface AppProps {
  ts: TopState;
  setTS: React.Dispatch<React.SetStateAction<TopState>>;
}

export interface FindMarketsOptions {
  refSystem?: string;
  maxDistance: number;
  maxArrival: number;
  shipSize: string;
  noSurface: boolean;
  noFC: boolean;
  requireNeed: boolean;
  hasShipyard: boolean;
  commodities?: Cargo;
  buildIds?: string[];
}

export interface FoundMarkets {
  preparedAt: string;
  buildIds?: string[];
  systemName: string;
  commodities?: Cargo;
  markets: MarketSummary[];
}

export interface MarketSummary {
  marketId: number;
  stationName: string;
  type: string;
  economy: string;
  economies: Record<string, number>;
  updatedAt: string;
  supplies: Record<string, number>;
  surface: boolean;
  padSize: string;

  bodyName: string;
  systemName: string;
  distance: number;
  distanceToArrival: number;
  starPos: number[];
}

export interface ResponseEdsmStations {
  id: number;
  id64: number;
  name: string;
  url: string;
  stations: StationEDSM[];
}

export interface StationEDSM {
  id: number;
  marketId: string;
  name: string;
  type: string;
  distanceToArrival: number;
  economy: string;
  secondEconomy: string;
  haveMarket: boolean;
  haveOutfitting: boolean;
  haveShipyard: boolean;

  body?: {
    id: number;
    name: string;
  }

  controllingFaction: {
    id: number;
    name: string;
  }
}

export interface ResponseEdsmSystem {
  name: string;
  coords: {
    x: number;
    y: number;
    z: number;
  }
}

export interface ResponseEdsmSystemBodies {
  id: number;
  id64: number;
  name: string;
  url: string;
  bodyCount: number;
  bodies: ResponseEdsmSystemBody[];
}

export interface ResponseEdsmSystemBody {
  id: number;
  id64: number;
  bodyId: number;
  name: string;
  type?: string;
  subType?: string;
  distanceToArrival: number;
  isLandable: boolean;

  // TODO: add more fields?
}

export interface ResponseEdsmTypeAhead {
  id: number;
  value: string;
  communityName?: string;
  coordinatesLocked: boolean;
  coords: {
    x: number;
    y: number;
    z: number;
  },
  haveDuplicate: boolean;
}

export interface ResponseEdsmSystemFactions {
  id: number;
  id64: number;
  name: string;
  url: string;

  // TODO: factions[] ..?
}

export enum SortMode {
  alpha = 'Alpha sort',
  group = 'By type',
  econ = 'By Economy',
}

export interface QuickSearchStation {
  market_id: number;
  name: string;
  carrier_name?: string;
  system_id64: number;
  system_x: number;
  system_y: number;
  system_z: number;
}

export interface KnownFC {
  marketId: number;
  name: string;
  displayName: string;
  owner?: string;
  cargo: Cargo;
  systemName?: string;
  id64?: number;
  starPos?: number[];
  access: string;
  notorious: boolean;
  lastRefresh?: string;
  sales?: MarketOrder[];
  purchases?: MarketOrder[];

  icon?: string; // (added locally)
}

interface MarketOrder {
  name: string;
  price: number;
  total?: number;
  outstanding?: number;
}

export const mapFCAccess = (val: string) => {
  return val === 'SquadronAndFriends'
    ? 'Squadron and Friends'
    : val;
}

export const mapCommodityIcon: Record<string, string> = {
  Chemicals: 'TestBeaker',
  ConsumerItems: 'ShoppingCart',
  'Consumer Items': 'ShoppingCart',
  'Legal Drugs': 'Wines',
  Foods: 'EatDrink',
  Industrial: 'CubeShape',
  'Industrial Materials': 'CubeShape',
  Machinery: 'ProductVariant', // 'CubeShape',
  Medicines: 'Health', //'Medical',
  Metals: 'WebAppBuilderModule', //'ViewInAR',
  Minerals: 'Diamond',
  Textiles: 'Shirt',
  Salvage: 'Quantity',
  Technology: 'Robot',
  Waste: 'RecycleBin',
  Weapons: 'GripperTool', // IncidentTriangle
}

/** Prior mistakes and corrections in the cargo names:
 * 
 *  From > To
 * 
 *  microbialfurnaces > heliostaticfurnaces
 *  landenrichmentsystems > terrainenrichmentsystems
 *  muonimager > mutomimager
 *  combatstabilizers > combatstabilisers
 * 
 **/

/** A map of Colonization relevant cargo item names to display names */
export const mapCommodityNames: Record<string, string> = {
  "advancedcatalysers": "Advanced Catalysers",
  "agriculturalmedicines": "Agri-Medicines",
  "aluminium": "Aluminium",
  "animalmeat": "Animal Meat",
  "autofabricators": "Auto-Fabricators",
  "basicmedicines": "Basic Medicines",
  "battleweapons": "Battle Weapons",
  "beer": "Beer",
  "bioreducinglichen": "Bioreducing Lichen",
  "biowaste": "Biowaste",
  "buildingfabricators": "Building Fabricators",
  "ceramiccomposites": "Ceramic Composites",
  "cmmcomposite": "CMM Composite",
  "coffee": "Coffee",
  "combatstabilisers": "Combat Stabilisers",
  "computercomponents": "Computer Components",
  "copper": "Copper",
  "cropharvesters": "Crop Harvesters",
  "emergencypowercells": "Emergency Power Cells",
  "evacuationshelter": "Evacuation Shelter",
  "fish": "Fish",
  "foodcartridges": "Food Cartridges",
  "fruitandvegetables": "Fruit and Vegetables",
  "geologicalequipment": "Geological Equipment",
  "grain": "Grain",
  "hazardousenvironmentsuits": "H.E. Suits",
  "heliostaticfurnaces": "Microbial Furnaces",
  "insulatingmembrane": "Insulating Membrane",
  "liquidoxygen": "Liquid oxygen",
  "liquor": "Liquor",
  "medicaldiagnosticequipment": "Medical Diagnostic Equipment",
  "microcontrollers": "Micro Controllers",
  "militarygradefabrics": "Military Grade Fabrics",
  "mineralextractors": "Mineral Extractors",
  "mutomimager": "Muon Imager",
  "nonlethalweapons": "Non-Lethal Weapons",
  "pesticides": "Pesticides",
  "polymers": "Polymers",
  "powergenerators": "Power Generators",
  "reactivearmour": "Reactive Armour",
  "resonatingseparators": "Resonating Separators",
  "robotics": "Robotics",
  "semiconductors": "Semiconductors",
  "steel": "Steel",
  "structuralregulators": "Structural Regulators",
  "superconductors": "Superconductors",
  "surfacestabilisers": "Surface Stabilisers",
  "survivalequipment": "Survival Equipment",
  "tea": "Tea",
  "terrainenrichmentsystems": "Land Enrichment Systems",
  "thermalcoolingunits": "Thermal Cooling Units",
  "titanium": "Titanium",
  "tritium": "Tritium",
  "water": "Water",
  "waterpurifiers": "Water Purifiers",
  "wine": "Wine",

  // prior mistakes
  "combatstabilizers": "Combat Stabilisers",
  "muonimager": "Muon Imager",
  "landenrichmentsystems": "Land Enrichment Systems",
  "microbialfurnaces": "Microbial Furnaces",
};

export const mapSourceEconomy: Record<string, string> = {
  "advancedcatalysers": "hightech",
  "agriculturalmedicines": "hightech",
  "aluminium": "refinery",
  "animalmeat": "agriculture",
  "autofabricators": "hightech",
  "basicmedicines": "hightech,industrial",
  "battleweapons": "hightech,industrial,military",
  "beer": "agriculture",
  "bioreducinglichen": "hightech",
  "biowaste": "not/agri",
  "buildingfabricators": "industrial",
  "ceramiccomposites": "refinery/surface",
  "cmmcomposite": "refinery/surface",
  "coffee": "agriculture",
  "combatstabilisers": "hightech",
  "computercomponents": "industrial",
  "copper": "refinery",
  "cropharvesters": "industrial",
  "emergencypowercells": "industrial/surface",
  "evacuationshelter": "hightech",
  "fish": "agriculture",
  "foodcartridges": "industrial",
  "fruitandvegetables": "agriculture",
  "geologicalequipment": "industrial",
  "grain": "agriculture",
  "hazardousenvironmentsuits": "hightech",
  "heliostaticfurnaces": "hightech",
  "insulatingmembrane": "refinery/orbital",
  "liquidoxygen": "refinery",
  "liquor": "agriculture,industrial",
  "medicaldiagnosticequipment": "hightech",
  "microcontrollers": "hightech",
  "militarygradefabrics": "refinery",
  "mineralextractors": "industrial",
  "mutomimager": "industrial/surface,hightech/surface",
  "nonlethalweapons": "hightech,military",
  "pesticides": "hightech",
  "polymers": "refinery",
  "powergenerators": "industrial",
  "reactivearmour": "hightech,military",
  "resonatingseparators": "hightech",
  "robotics": "hightech",
  "semiconductors": "refinery",
  "steel": "refinery",
  "structuralregulators": "hightech",
  "superconductors": "refinery",
  "surfacestabilisers": "refinery",
  "survivalequipment": "industrial",
  "tea": "agriculture",
  "terrainenrichmentsystems": "hightech",
  "thermalcoolingunits": "industrial",
  "titanium": "refinery",
  "tritium": "refinery",
  "water": "agriculture",
  "waterpurifiers": "industrial",
  "wine": "agriculture",

  // prior mistakes
  "combatstabilizers": "hightech",
  "muonimager": "industrial/surface,hightech/surface",
  "landenrichmentsystems": "hightech",
  "microbialfurnaces": "hightech",
};

export const mapShipNames: Record<string, string> = {
  'sidewinder': 'Sidewinder',
  'eagle': 'Eagle',
  'hauler': 'Hauler',
  'adder': 'Adder',
  'empire_eagle': 'Imperial Eagle',
  'viper': 'Viper',
  'cobrakiii': 'Cobra Mk III',
  "cobramkiv": 'Cobra Mk IV',
  'viper_mkiv': 'Viper Mk IV ',
  'diamondback': 'Diamondback Scout',
  'type6': 'Type-6 Transporter',
  'dolphin': 'Dolphin',
  'diamondbackxxl': 'Diamondback Explorer',
  'empire_courier': 'Imperial Courier',
  'independent_trader': 'Keelback',
  'asp_scout': 'Asp Scout',
  'vulture': 'Vulture',
  'asp': 'Asp Explorer',
  'federation_dropship': 'Federal Dropship',
  'type7': 'Type-7 Transporter',
  'typex': 'Alliance Chieftain',
  'federation_dropship_mkii': 'Federal Assault Ship',
  'empire_trader': 'Imperial Clipper',
  'typex_2': 'Alliance Crusader',
  'typex_3': 'Alliance Challenger',
  'federation_gunship': 'Federal Gunship',
  'krait_light': 'Krait Phantom',
  'krait_mkii': 'Krait Mk II',
  'orca': 'Orca',
  'ferdelance': 'Fer-de-lance',
  'mamba': 'Mamba',
  'python': 'Python',
  'python_nx': 'Python Mk II',
  'type8': 'Type-8 Transporter',
  'type9': 'Type-9 Heavy',
  'belugaliner': 'Beluga Liner',
  'type9_military': 'Type-10 Defender',
  'anaconda': 'Anaconda',
  'federation_corvette': 'Federal Corvette',
  'cutter': 'Imperial Cutter',
  'mandalay': 'Mandalay',
  'cobramkv': 'Cobra Mk V',
  'corsair': 'Corsair',
  'panthermkii': 'Panther Mk 2',
  'lakonminer': 'Type-11 Prospector',
};
