import type { CityData } from "@/lib/cities.data";

// Same six Kings County communities as Hanford HVAC (geo data checked there).
// uniqueNote is welding-specific and feeds the city page FAQ.
const weldingCities: CityData[] = [
  {
    citySlug: "hanford",
    cityName: "Hanford",
    county: "Kings County",
    zipCodes: ["93230", "93232"],
    latitude: 36.32744,
    longitude: -119.64568,
    weatherMaxTemp: 106,
    localPoiMarkers: ["Hanford industrial park", "10th Avenue farm corridor", "Lacey Boulevard", "Downtown Hanford / Courthouse Square"],
    permitOfficeUrl: "https://www.cityofhanfordca.com/149/Building-Division",
    nearbyCity: "Visalia",
    population: 57000,
    driveFromHub: "0 min",
    uniqueNote:
      "Hanford work splits between dairies and row-crop ground on the edge of town and shops, trailers and gates inside it. Most calls are mild steel repair: cracked frames, worn hitch points, broken gate hinges and feed equipment that has to run again by the next milking.",
  },
  {
    citySlug: "lemoore",
    cityName: "Lemoore",
    county: "Kings County",
    zipCodes: ["93245"],
    latitude: 36.30077,
    longitude: -119.78272,
    weatherMaxTemp: 106,
    localPoiMarkers: ["NAS Lemoore corridor", "Downtown Lemoore", "Lemoore industrial area", "West Hills College area"],
    permitOfficeUrl: "https://www.lemoore.com/departments/building",
    nearbyCity: "Hanford",
    population: 26000,
    driveFromHub: "12 min",
    uniqueNote:
      "Lemoore sits between cotton, tomato and dairy ground to the west and the newer subdivisions near the base. That means harvester and implement repair in season, plus steady trailer, gate and fence work for homeowners and small shops year-round.",
  },
  {
    citySlug: "corcoran",
    cityName: "Corcoran",
    county: "Kings County",
    zipCodes: ["93212"],
    latitude: 36.09802,
    longitude: -119.5604,
    weatherMaxTemp: 107,
    localPoiMarkers: ["Whitley Avenue corridor", "Cotton-processing district", "Tulare Lake basin farmland", "Downtown Corcoran"],
    permitOfficeUrl: "https://www.cityofcorcoran.com/building-department",
    nearbyCity: "Hanford",
    population: 22000,
    driveFromHub: "20 min",
    uniqueNote:
      "Corcoran is large-acreage Tulare Lake basin farming: cotton, tomatoes, alfalfa and the heavy tillage and harvest equipment that goes with them. Repairs here tend toward thick plate, worn wear surfaces and long field drives, so a mobile rig that carries its own power matters.",
  },
  {
    citySlug: "armona",
    cityName: "Armona",
    county: "Kings County",
    zipCodes: ["93202"],
    latitude: 36.3141,
    longitude: -119.7079,
    weatherMaxTemp: 106,
    localPoiMarkers: ["14th Avenue corridor", "Armona packing and ag supply yards", "rural Kings County parcels"],
    permitOfficeUrl: "https://www.countyofkings.com/departments/community-development",
    nearbyCity: "Hanford",
    population: 4200,
    driveFromHub: "8 min",
    uniqueNote:
      "Armona is small parcels, orchards and ag supply yards minutes from Hanford. Typical jobs are trailer and implement repair, pipe corrals, and gates on rural lots where hauling the piece to a shop costs more than having the welder come out.",
  },
  {
    citySlug: "stratford",
    cityName: "Stratford",
    county: "Kings County",
    zipCodes: ["93266"],
    latitude: 36.18661,
    longitude: -119.82652,
    weatherMaxTemp: 107,
    localPoiMarkers: ["State Route 41 corridor", "Kings River bottom farmland", "Stratford Elementary area"],
    permitOfficeUrl: "https://www.countyofkings.com/departments/community-development",
    nearbyCity: "Lemoore",
    population: 1200,
    driveFromHub: "25 min",
    uniqueNote:
      "Stratford is surrounded by row crops and dairies along the Kings River bottom, a long way from any fabrication shop. Field repair of tillage tools, irrigation pipe and pump stands is the bulk of the work, and travel time is part of every quote.",
  },
  {
    citySlug: "kettleman-city",
    cityName: "Kettleman City",
    county: "Kings County",
    zipCodes: ["93239"],
    latitude: 36.00829,
    longitude: -119.96157,
    weatherMaxTemp: 108,
    localPoiMarkers: ["I-5 / SR-41 junction", "Kettleman City truck stops", "Westside orchard and row-crop ground"],
    permitOfficeUrl: "https://www.countyofkings.com/departments/community-development",
    nearbyCity: "Hanford",
    population: 1400,
    driveFromHub: "35 min",
    uniqueNote:
      "Kettleman City is westside almonds, pistachios and tomatoes plus the I-5 truck corridor. Calls here are split between orchard and harvest equipment and roadside trailer repairs for haulers who need to get moving again.",
  },
];

export default weldingCities;
