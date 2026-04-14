import type { PokemonDetail, PokemonListItem } from "../types/pokemon";

const BASE = process.env.EXPO_PUBLIC_BASE_URI;

const formatFlavorText = (value: string | undefined) =>
  value?.replace(/[\f\n\r]+/g, " ").replace(/\s+/g, " ").trim() || "";

export const getPokemons = async (offset: number) => {
  const res = await fetch(`${BASE}pokemon?limit=10&offset=${offset}`);
  const data = await res.json();

  return {
    results: data.results.map((p: any) => {
      const id = p.url.split("/").filter(Boolean).pop();

      return {
        id: Number(id),
        name: p.name,
      } satisfies Pick<PokemonListItem, "id" | "name">;
    }),
    next: data.next,
  };
};

export const getPokemonPreview = async (id: number): Promise<PokemonListItem> => {
  const [detailsRes, speciesRes] = await Promise.all([
    fetch(`${BASE}pokemon/${id}`),
    fetch(`${BASE}pokemon-species/${id}`),
  ]);

  const details = await detailsRes.json();
  const species = await speciesRes.json();

  const genus =
    species.genera?.find((entry: any) => entry.language.name === "en")?.genus ||
    null;

  return {
    id: details.id,
    name: details.name,
    image:
      details.sprites.other?.["official-artwork"]?.front_default ||
      details.sprites.front_default ||
      "",
    color: species.color?.name || "gray",
    genus,
    types: details.types.map((typeEntry: any) => typeEntry.type.name),
    baseExperience: details.base_experience,
    isLegendary: species.is_legendary,
    isMythical: species.is_mythical,
  };
};

export const getPokemonFull = async (id: number): Promise<PokemonDetail> => {
  const [detailsRes, speciesRes] = await Promise.all([
    fetch(`${BASE}pokemon/${id}`),
    fetch(`${BASE}pokemon-species/${id}`),
  ]);

  const details = await detailsRes.json();
  const species = await speciesRes.json();

  const officialArtwork =
    details.sprites.other?.["official-artwork"]?.front_default ||
    details.sprites.front_default ||
    "";

  const officialArtworkShiny =
    details.sprites.other?.["official-artwork"]?.front_shiny || null;

  const description = formatFlavorText(
    species.flavor_text_entries?.find((entry: any) => entry.language.name === "en")
      ?.flavor_text,
  );

  const genus =
    species.genera?.find((entry: any) => entry.language.name === "en")?.genus ||
    null;

  return {
    id: details.id,
    name: details.name,
    image: officialArtwork,
    color: species.color?.name || "gray",
    genus,
    types: details.types.map((typeEntry: any) => typeEntry.type.name),
    baseExperience: details.base_experience,
    isLegendary: species.is_legendary,
    isMythical: species.is_mythical,
    description,
    cry: details.cries?.latest || null,
    order: details.order,
    height: details.height,
    weight: details.weight,
    isDefault: details.is_default,
    encounterUrl: details.location_area_encounters,
    abilities: details.abilities.map((abilityEntry: any) => ({
      name: abilityEntry.ability.name,
      hidden: abilityEntry.is_hidden,
      slot: abilityEntry.slot,
    })),
    stats: details.stats.map((statEntry: any) => ({
      name: statEntry.stat.name,
      value: statEntry.base_stat,
      effort: statEntry.effort,
    })),
    moves: details.moves
      .map((moveEntry: any) => ({
        name: moveEntry.move.name,
        versions: moveEntry.version_group_details
          .map((versionEntry: any) => ({
            level: versionEntry.level_learned_at || 0,
            method: versionEntry.move_learn_method.name,
            versionGroup: versionEntry.version_group.name,
          }))
          .sort((a: any, b: any) => {
            if (a.level !== b.level) {
              return a.level - b.level;
            }

            return a.versionGroup.localeCompare(b.versionGroup);
          }),
      }))
      .sort((a: any, b: any) => a.name.localeCompare(b.name)),
    heldItems: details.held_items.map((heldItemEntry: any) => ({
      name: heldItemEntry.item.name,
      versions: heldItemEntry.version_details
        .map((versionEntry: any) => versionEntry.version.name)
        .sort((a: string, b: string) => a.localeCompare(b)),
    })),
    forms: details.forms.map((formEntry: any) => ({
      name: formEntry.name,
      url: formEntry.url,
    })),
    varieties: species.varieties.map((varietyEntry: any) => ({
      name: varietyEntry.pokemon.name,
      url: varietyEntry.pokemon.url,
      isDefault: varietyEntry.is_default,
    })),
    games: details.game_indices
      .map((gameEntry: any) => ({
        name: gameEntry.version.name,
        index: gameEntry.game_index,
      }))
      .sort((a: any, b: any) => a.index - b.index),
    sprites: {
      front: details.sprites.front_default,
      back: details.sprites.back_default,
      shiny: details.sprites.front_shiny,
      backShiny: details.sprites.back_shiny,
      officialArtwork: officialArtwork || null,
      officialArtworkShiny,
      home: details.sprites.other?.home?.front_default || null,
      homeShiny: details.sprites.other?.home?.front_shiny || null,
      showdown: details.sprites.other?.showdown?.front_default || null,
      showdownShiny: details.sprites.other?.showdown?.front_shiny || null,
      dreamWorld: details.sprites.other?.dream_world?.front_default || null,
    },
    evolutionUrl: species.evolution_chain.url,
    habitat: species.habitat?.name || null,
    shape: species.shape?.name || null,
    growthRate: species.growth_rate?.name || null,
    captureRate: species.capture_rate ?? null,
    baseHappiness: species.base_happiness ?? null,
    generation: species.generation?.name || null,
    isBaby: species.is_baby,
  };
};

export const getEvolutionChain = async (url: string) => {
  const res = await fetch(url);
  return res.json();
};
