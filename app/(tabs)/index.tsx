import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { startTransition, useDeferredValue, useMemo, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import PokemonGrid from "../../components/PokemonGrid";
import SearchBar from "../../components/SearchBar";
import { colorMap } from "../../constants/colors";
import { filterAndSortPokemons, formatLabel } from "../../utils/pokemon";
import { usePokemons } from "../../hooks/usePokemons";

const homeQuickFilters = ["all", "grass", "fire", "water", "electric", "legendary"] as const;

export default function HomeScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [quickFilter, setQuickFilter] =
    useState<(typeof homeQuickFilters)[number]>("all");

  const deferredSearch = useDeferredValue(search);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = usePokemons();

  const pokemons = useMemo(
    () => data?.pages.flatMap((page) => page.results) || [],
    [data],
  );

  const filteredPokemons = useMemo(
    () =>
      filterAndSortPokemons(pokemons, {
        query: deferredSearch,
        types:
          quickFilter !== "all" && quickFilter !== "legendary" ? [quickFilter] : [],
        region: "all",
        rarity: quickFilter === "legendary" ? "legendary" : "all",
        sortBy: "id-asc",
      }),
    [deferredSearch, pokemons, quickFilter],
  );

  const featuredPokemons = useMemo(
    () =>
      [...pokemons]
        .sort((first, second) => second.baseExperience - first.baseExperience)
        .slice(0, 5),
    [pokemons],
  );

  const distinctTypes = useMemo(
    () => new Set(pokemons.flatMap((pokemon) => pokemon.types)).size,
    [pokemons],
  );

  const rareCount = useMemo(
    () => pokemons.filter((pokemon) => pokemon.isLegendary || pokemon.isMythical).length,
    [pokemons],
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#EAF1F4" }}>
      <PokemonGrid
        data={filteredPokemons}
        onPressItem={(pokemonId) => router.push(`/pokemon/${pokemonId}`)}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onEndReached={fetchNextPage}
        ListHeaderComponent={
          <View>
            <LinearGradient
              colors={["#FFFFFF", "#DDEAF1"]}
              style={{
                marginHorizontal: 6,
                borderRadius: 30,
                padding: 22,
              }}
            >
              <Text style={{ color: "#52606D", fontSize: 12, fontWeight: "800" }}>
                PRO POKEDEX
              </Text>
              <Text
                style={{
                  fontSize: 30,
                  fontWeight: "900",
                  color: "#102A43",
                  marginTop: 10,
                }}
              >
                Discover every Pokemon with battle-ready depth.
              </Text>
              <Text style={{ color: "#52606D", marginTop: 10, lineHeight: 22 }}>
                Browse official art, varieties, stats, evolution lines, learnsets,
                and species data in one polished experience.
              </Text>

              <View style={{ marginTop: 18 }}>
                <SearchBar
                  value={search}
                  onChange={(value) => startTransition(() => setSearch(value))}
                  onFilterPress={() =>
                    router.push({
                      pathname: "/discover",
                      params: search ? { q: search } : undefined,
                    })
                  }
                />
              </View>

              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  marginTop: 18,
                }}
              >
                {[
                  { label: "Loaded", value: String(pokemons.length) },
                  { label: "Types", value: String(distinctTypes) },
                  { label: "Rares", value: String(rareCount) },
                ].map((item) => (
                  <View
                    key={item.label}
                    style={{
                      width: "31%",
                      backgroundColor: "#FFFFFFCC",
                      borderRadius: 22,
                      padding: 14,
                    }}
                  >
                    <Text style={{ color: "#52606D", fontSize: 12 }}>{item.label}</Text>
                    <Text
                      style={{
                        marginTop: 6,
                        color: "#102A43",
                        fontSize: 22,
                        fontWeight: "900",
                      }}
                    >
                      {item.value}
                    </Text>
                  </View>
                ))}
              </View>
            </LinearGradient>

            <View style={{ marginTop: 24, }}>
              <Text
                style={{
                  marginHorizontal: 12,
                  color: "#102A43",
                  fontSize: 22,
                  fontWeight: "900",
                }}
              >
                Quick Focus
              </Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 14 }}
              >
                {homeQuickFilters.map((filter) => {
                  const active = quickFilter === filter;

                  return (
                    <TouchableOpacity
                      key={filter}
                      onPress={() => setQuickFilter(filter)}
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 10,
                        borderRadius: 999,
                        backgroundColor: active ? "#102A43" : "#fff",
                        marginRight: 10,
                      }}
                    >
                      <Text
                        style={{
                          color: active ? "#fff" : "#52606D",
                          fontWeight: "800",
                        }}
                      >
                        {filter === "all" ? "All" : formatLabel(filter)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <View style={{ marginTop: 26 }}>
              <View
                style={{
                  marginHorizontal: 12,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <View>
                  <Text style={{ color: "#102A43", fontSize: 22, fontWeight: "900" }}>
                    Featured Creatures
                  </Text>
                  <Text style={{ color: "#64748B", marginTop: 4 }}>
                    Highest base experience from your loaded catalog
                  </Text>
                </View>

                <TouchableOpacity onPress={() => router.push("/discover")}>
                  <Text style={{ color: "#4C4B7D", fontWeight: "800" }}>See all</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 14, paddingBottom: 14 }}
              >
                {featuredPokemons.map((pokemon) => (
                  <TouchableOpacity
                    key={pokemon.id}
                    onPress={() => router.push(`/pokemon/${pokemon.id}`)}
                    style={{
                      width: 220,
                      backgroundColor: "#fff",
                      borderRadius: 28,
                      padding: 16,
                      marginRight: 14,
                      shadowColor: "#1E293B",
                      shadowOpacity: 0.08,
                      shadowRadius: 16,
                      elevation: 6,
                    }}
                  >
                    <View
                      style={{
                        backgroundColor: colorMap[pokemon.color] || "#EEF2F7",
                        borderRadius: 22,
                        alignItems: "center",
                        paddingVertical: 10,
                      }}
                    >
                      <Image
                        source={{ uri: pokemon.image }}
                        style={{ width: 120, height: 120 }}
                      />
                    </View>

                    <Text
                      style={{
                        marginTop: 14,
                        fontSize: 18,
                        fontWeight: "800",
                        color: "#102A43",
                      }}
                    >
                      {formatLabel(pokemon.name)}
                    </Text>
                    <Text style={{ marginTop: 4, color: "#64748B" }}>
                      {formatLabel(pokemon.genus)}
                    </Text>
                    <Text style={{ marginTop: 10, color: "#334155", fontWeight: "700" }}>
                      Base XP {pokemon.baseExperience}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View
              style={{
                marginHorizontal: 12,
                marginTop: 28,
                marginBottom: 6,
              }}
            >
              <Text style={{ color: "#102A43", fontSize: 22, fontWeight: "900" }}>
                National Dex
              </Text>
              <Text style={{ color: "#64748B", marginTop: 4 }}>
                Scroll, search, and open any Pokemon for deep detail.
              </Text>
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
}
