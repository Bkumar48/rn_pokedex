export interface PokemonListItem {
  id: number;
  name: string;
  image: string;
  color: string;
  genus: string | null;
  types: string[];
  baseExperience: number;
  isLegendary: boolean;
  isMythical: boolean;
}

export interface PokemonAbility {
  name: string;
  hidden: boolean;
  slot: number;
}

export interface PokemonStat {
  name: string;
  value: number;
  effort: number;
}

export interface PokemonMoveVersion {
  level: number;
  method: string;
  versionGroup: string;
}

export interface PokemonMove {
  name: string;
  versions: PokemonMoveVersion[];
}

export interface PokemonHeldItem {
  name: string;
  versions: string[];
}

export interface PokemonForm {
  name: string;
  url: string;
}

export interface PokemonVariety {
  name: string;
  url: string;
  isDefault: boolean;
}

export interface PokemonGameEntry {
  name: string;
  index: number;
}

export interface PokemonSprites {
  front: string | null;
  back: string | null;
  shiny: string | null;
  backShiny: string | null;
  officialArtwork: string | null;
  officialArtworkShiny: string | null;
  home: string | null;
  homeShiny: string | null;
  showdown: string | null;
  showdownShiny: string | null;
  dreamWorld: string | null;
}

export interface PokemonDetail extends PokemonListItem {
  description: string;
  cry: string | null;
  order: number;
  height: number;
  weight: number;
  isDefault: boolean;
  encounterUrl: string;
  abilities: PokemonAbility[];
  stats: PokemonStat[];
  moves: PokemonMove[];
  heldItems: PokemonHeldItem[];
  forms: PokemonForm[];
  varieties: PokemonVariety[];
  games: PokemonGameEntry[];
  sprites: PokemonSprites;
  evolutionUrl: string;
  habitat: string | null;
  shape: string | null;
  growthRate: string | null;
  captureRate: number | null;
  baseHappiness: number | null;
  generation: string | null;
  isBaby: boolean;
}
