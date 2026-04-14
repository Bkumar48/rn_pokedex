import { useQuery } from "@tanstack/react-query";
import { getPokemonFull } from "../services/pokemon.service";

export const usePokemonDetail = (id: number) => {
  return useQuery({
    queryKey: ["pokemon", id],
    queryFn: () => getPokemonFull(id),
    staleTime: 1000 * 60 * 5,
  });
};