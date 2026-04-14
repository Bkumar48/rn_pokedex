import { useQuery } from "@tanstack/react-query";
import { getEvolutionChain } from "../services/pokemon.service";

export const useEvolution = (url?: string) => {
  return useQuery({
    queryKey: ["evolution", url],
    enabled: !!url,

    queryFn: async () => {
      const evo = await getEvolutionChain(url!);

      const result: any[] = [];

      const traverse = (node: any) => {
        result.push({
          name: node.species.name,
          url: node.species.url,
        });

        node.evolves_to.forEach(traverse);
      };

      traverse(evo.chain);
      return result;
    },
  });
};