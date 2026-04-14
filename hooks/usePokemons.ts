import { useInfiniteQuery } from "@tanstack/react-query";
import { getPokemonPreview, getPokemons } from "../services/pokemon.service";

export const usePokemons = () => {
  return useInfiniteQuery({
    queryKey: ["pokemons"],

    queryFn: async ({ pageParam = 0 }) => {
      const data = await getPokemons(pageParam);

      const results = await Promise.all(
        data.results.map((_: any, index: number) => {
          const id = pageParam + index + 1;
          return getPokemonPreview(id);
        })
      );

      return {
        results,
        nextOffset: data.next ? pageParam + 10 : undefined,
      };
    },

    getNextPageParam: (lastPage) => lastPage.nextOffset,

    staleTime: 1000 * 60 * 5, 
    gcTime: 1000 * 60 * 10,
    initialPageParam: 0,
  });
};
