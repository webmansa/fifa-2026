export interface Venue {
  fifaName: string;
  realName: string;
  aliases: string[];
  address: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  timezone: string;
}

const venues: Venue[] = [
  {
    fifaName: "Atlanta Stadium",
    realName: "Mercedes-Benz Stadium",
    aliases: ["atlanta", "atlanta stadium", "mercedes-benz stadium", "mercedes benz stadium"],
    address: "1 AMB Dr NW",
    city: "Atlanta",
    region: "GA",
    postalCode: "30313",
    country: "USA",
    timezone: "America/New_York"
  },
  {
    fifaName: "Boston Stadium",
    realName: "Gillette Stadium",
    aliases: ["boston", "boston stadium", "gillette stadium", "foxborough"],
    address: "1 Patriot Pl",
    city: "Foxborough",
    region: "MA",
    postalCode: "02035",
    country: "USA",
    timezone: "America/New_York"
  },
  {
    fifaName: "Dallas Stadium",
    realName: "AT&T Stadium",
    aliases: ["dallas", "dallas stadium", "at&t stadium", "att stadium", "arlington"],
    address: "1 AT&T Way",
    city: "Arlington",
    region: "TX",
    postalCode: "76011",
    country: "USA",
    timezone: "America/Chicago"
  },
  {
    fifaName: "Houston Stadium",
    realName: "NRG Stadium",
    aliases: ["houston", "houston stadium", "nrg stadium"],
    address: "NRG Pkwy",
    city: "Houston",
    region: "TX",
    postalCode: "77054",
    country: "USA",
    timezone: "America/Chicago"
  },
  {
    fifaName: "Kansas City Stadium",
    realName: "Arrowhead Stadium",
    aliases: ["kansas city", "kansas city stadium", "arrowhead stadium"],
    address: "1 Arrowhead Dr",
    city: "Kansas City",
    region: "MO",
    postalCode: "64129",
    country: "USA",
    timezone: "America/Chicago"
  },
  {
    fifaName: "Los Angeles Stadium",
    realName: "SoFi Stadium",
    aliases: ["los angeles", "los angeles stadium", "sofi stadium", "inglewood"],
    address: "1001 Stadium Dr",
    city: "Inglewood",
    region: "CA",
    postalCode: "90301",
    country: "USA",
    timezone: "America/Los_Angeles"
  },
  {
    fifaName: "Miami Stadium",
    realName: "Hard Rock Stadium",
    aliases: ["miami", "miami stadium", "hard rock stadium", "miami gardens"],
    address: "347 Don Shula Dr",
    city: "Miami Gardens",
    region: "FL",
    postalCode: "33056",
    country: "USA",
    timezone: "America/New_York"
  },
  {
    fifaName: "New York New Jersey Stadium",
    realName: "MetLife Stadium",
    aliases: ["new york new jersey", "new york new jersey stadium", "metlife stadium", "east rutherford"],
    address: "1 MetLife Stadium Dr",
    city: "East Rutherford",
    region: "NJ",
    postalCode: "07073",
    country: "USA",
    timezone: "America/New_York"
  },
  {
    fifaName: "Philadelphia Stadium",
    realName: "Lincoln Financial Field",
    aliases: ["philadelphia", "philadelphia stadium", "lincoln financial field"],
    address: "1 Lincoln Financial Field Way",
    city: "Philadelphia",
    region: "PA",
    postalCode: "19148",
    country: "USA",
    timezone: "America/New_York"
  },
  {
    fifaName: "San Francisco Bay Area Stadium",
    realName: "Levi's Stadium",
    aliases: ["san francisco", "san francisco bay area", "san francisco bay area stadium", "levi's stadium", "levis stadium", "santa clara"],
    address: "4900 Marie P DeBartolo Way",
    city: "Santa Clara",
    region: "CA",
    postalCode: "95054",
    country: "USA",
    timezone: "America/Los_Angeles"
  },
  {
    fifaName: "Seattle Stadium",
    realName: "Lumen Field",
    aliases: ["seattle", "seattle stadium", "lumen field"],
    address: "800 Occidental Ave S",
    city: "Seattle",
    region: "WA",
    postalCode: "98134",
    country: "USA",
    timezone: "America/Los_Angeles"
  },
  {
    fifaName: "Toronto Stadium",
    realName: "BMO Field",
    aliases: ["toronto", "toronto stadium", "bmo field"],
    address: "170 Princes' Blvd",
    city: "Toronto",
    region: "ON",
    postalCode: "M6K 3C3",
    country: "Canada",
    timezone: "America/Toronto"
  },
  {
    fifaName: "BC Place Vancouver",
    realName: "BC Place",
    aliases: ["vancouver", "bc place", "bc place vancouver", "vancouver stadium"],
    address: "777 Pacific Blvd",
    city: "Vancouver",
    region: "BC",
    postalCode: "V6B 4Y8",
    country: "Canada",
    timezone: "America/Vancouver"
  },
  {
    fifaName: "Estadio Guadalajara",
    realName: "Estadio Akron",
    aliases: ["guadalajara", "estadio guadalajara", "estadio akron", "zapopan"],
    address: "C. Cto. JVC 2800, El Bajio",
    city: "Zapopan",
    region: "Jalisco",
    postalCode: "45019",
    country: "Mexico",
    timezone: "America/Mexico_City"
  },
  {
    fifaName: "Mexico City Stadium",
    realName: "Estadio Azteca",
    aliases: ["mexico city", "mexico city stadium", "estadio azteca", "estadio banorte"],
    address: "Calz. de Tlalpan 3465, Santa Ursula Coapa, Coyoacan",
    city: "Mexico City",
    region: "CDMX",
    postalCode: "04650",
    country: "Mexico",
    timezone: "America/Mexico_City"
  },
  {
    fifaName: "Estadio Monterrey",
    realName: "Estadio BBVA",
    aliases: ["monterrey", "estadio monterrey", "estadio bbva", "guadalupe"],
    address: "Av. Pablo Livas 2011, La Pastora",
    city: "Guadalupe",
    region: "Nuevo Leon",
    postalCode: "67140",
    country: "Mexico",
    timezone: "America/Monterrey"
  }
];

export function normalizeVenueName(value: string): string {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9&]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function findVenue(value: string): Venue | undefined {
  const normalized = normalizeVenueName(value);
  return venues.find((venue) => {
    const names = [venue.fifaName, venue.realName, ...venue.aliases];
    return names.some((name) => {
      const candidate = normalizeVenueName(name);
      return candidate === normalized || normalized.includes(candidate) || candidate.includes(normalized);
    });
  });
}

export function formatVenueLocation(venue: Venue): string {
  return [
    venue.fifaName,
    venue.address,
    venue.city,
    venue.region,
    venue.postalCode,
    venue.country
  ].filter(Boolean).join(", ");
}
