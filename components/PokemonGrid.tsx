import type { ReactElement } from "react";
import { LegendList } from "@legendapp/list";
import { View, Text } from "react-native";

import type { PokemonListItem } from "../types/pokemon";
import Loader from "./Loader";
import PokemonCard from "./PokemonCard";

interface PokemonGridProps {
  data: PokemonListItem[];
  onPressItem: (pokemonId: number) => void;
  isFetchingNextPage?: boolean;
  hasNextPage?: boolean;
  onEndReached?: () => void;
  ListHeaderComponent?: ReactElement | null;
  ListEmptyComponent?: ReactElement | null;
}

export default function PokemonGrid({
  data,
  onPressItem,
  isFetchingNextPage = false,
  hasNextPage = false,
  onEndReached,
  ListHeaderComponent,
  ListEmptyComponent,
}: PokemonGridProps) {
  return (
    <LegendList
      data={data}
      numColumns={2}
      estimatedItemSize={240}
      keyExtractor={(item) => item.id.toString()}
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingHorizontal: 14,
        paddingTop: 18,
        paddingBottom: 132,
      }}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={
        ListEmptyComponent || (
          <View
            style={{
              paddingHorizontal: 18,
              paddingVertical: 36,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#64748B", textAlign: "center" }}>
              No Pokemon matched the current search and filters.
            </Text>
          </View>
        )
      }
      renderItem={({ item }) => (
        <PokemonCard item={item} onPress={() => onPressItem(item.id)} />
      )}
      ListFooterComponent={isFetchingNextPage ? <Loader /> : null}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage && onEndReached) {
          onEndReached();
        }
      }}
      onEndReachedThreshold={0.5}
      showsVerticalScrollIndicator={false}
    />
  );
}
