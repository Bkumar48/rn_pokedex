import {
  getRegionByPokemonId,
  type RegionKey,
  type SortKey,
} from "../constants/pokedex";
import type { PokemonDetail } from "../types/pokemon";

export interface PokemonBrowserFilters {
  query: string;
  types: string[];
  region: RegionKey | "all";
  rarity: "all" | "legendary" | "mythical";
  sortBy: SortKey;
}

export const formatLabel = (value?: string | null) => {
  if (!value) {
    return "Unknown";
  }

  return value
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
};

export const extractIdFromUrl = (url?: string | null) => {
  if (!url) {
    return null;
  }

  const id = url.split("/").filter(Boolean).pop();
  return id ? Number(id) : null;
};

export const getActiveFilterCount = (
  filters: Pick<PokemonBrowserFilters, "types" | "region" | "rarity">,
) => {
  let count = filters.types.length;

  if (filters.region !== "all") {
    count += 1;
  }

  if (filters.rarity !== "all") {
    count += 1;
  }

  return count;
};

export const filterAndSortPokemons = (
  pokemons: PokemonDetail[],
  filters: PokemonBrowserFilters,
) => {
  const query = filters.query.trim().toLowerCase();

  const filtered = pokemons.filter((pokemon) => {
    const matchesQuery =
      !query ||
      pokemon.name.includes(query) ||
      pokemon.id.toString().includes(query) ||
      pokemon.types.some((type) => type.includes(query));

    const matchesTypes =
      filters.types.length === 0 ||
      filters.types.every((type) => pokemon.types.includes(type));

    const matchesRegion =
      filters.region === "all" ||
      getRegionByPokemonId(pokemon.id)?.key === filters.region;

    const matchesRarity =
      filters.rarity === "all" ||
      (filters.rarity === "legendary" && pokemon.isLegendary) ||
      (filters.rarity === "mythical" && pokemon.isMythical);

    return matchesQuery && matchesTypes && matchesRegion && matchesRarity;
  });

  return filtered.sort((first, second) => {
    switch (filters.sortBy) {
      case "name-asc":
        return first.name.localeCompare(second.name);
      case "xp-desc":
        return second.baseExperience - first.baseExperience;
      case "weight-desc":
        return second.weight - first.weight;
      case "id-asc":
      default:
        return first.id - second.id;
    }
  });
};
