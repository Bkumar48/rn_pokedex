export const pokemonTypes = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

export const typeColorMap: Record<string, string> = {
  normal: "#E5E7EB",
  fire: "#FECACA",
  water: "#BFDBFE",
  electric: "#FEF08A",
  grass: "#BBF7D0",
  ice: "#CFFAFE",
  fighting: "#FECDD3",
  poison: "#E9D5FF",
  ground: "#FED7AA",
  flying: "#DBEAFE",
  psychic: "#FBCFE8",
  bug: "#D9F99D",
  rock: "#E7E5E4",
  ghost: "#DDD6FE",
  dragon: "#C7D2FE",
  dark: "#D6D3D1",
  steel: "#E2E8F0",
  fairy: "#FCE7F3",
};

export const regionRanges = [
  {
    key: "kanto",
    label: "Kanto",
    start: 1,
    end: 151,
    accent: "#FF6B6B",
    background: "#FFF1F2",
  },
  {
    key: "johto",
    label: "Johto",
    start: 152,
    end: 251,
    accent: "#F59E0B",
    background: "#FFF7ED",
  },
  {
    key: "hoenn",
    label: "Hoenn",
    start: 252,
    end: 386,
    accent: "#10B981",
    background: "#ECFDF3",
  },
  {
    key: "sinnoh",
    label: "Sinnoh",
    start: 387,
    end: 493,
    accent: "#3B82F6",
    background: "#EFF6FF",
  },
  {
    key: "unova",
    label: "Unova",
    start: 494,
    end: 649,
    accent: "#6366F1",
    background: "#EEF2FF",
  },
  {
    key: "kalos",
    label: "Kalos",
    start: 650,
    end: 721,
    accent: "#EC4899",
    background: "#FDF2F8",
  },
  {
    key: "alola",
    label: "Alola",
    start: 722,
    end: 809,
    accent: "#14B8A6",
    background: "#F0FDFA",
  },
  {
    key: "galar",
    label: "Galar",
    start: 810,
    end: 905,
    accent: "#8B5CF6",
    background: "#F5F3FF",
  },
  {
    key: "paldea",
    label: "Paldea",
    start: 906,
    end: 1025,
    accent: "#0EA5E9",
    background: "#F0F9FF",
  },
] as const;

export type RegionKey = (typeof regionRanges)[number]["key"];

export const sortOptions = [
  { key: "id-asc", label: "National No." },
  { key: "name-asc", label: "Name" },
  { key: "xp-desc", label: "Base XP" },
  { key: "weight-desc", label: "Weight" },
] as const;

export type SortKey = (typeof sortOptions)[number]["key"];

export const getRegionByPokemonId = (id: number) =>
  regionRanges.find((region) => id >= region.start && id <= region.end) || null;
