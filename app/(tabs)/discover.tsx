import { useLocalSearchParams, useRouter } from "expo-router";
import {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import PokemonGrid from "../../components/PokemonGrid";
import SearchBar from "../../components/SearchBar";
import {
  pokemonTypes,
  regionRanges,
  sortOptions,
  type RegionKey,
  type SortKey,
} from "../../constants/pokedex";
import { usePokemons } from "../../hooks/usePokemons";
import {
  filterAndSortPokemons,
  formatLabel,
  getActiveFilterCount,
} from "../../utils/pokemon";

const isRegionKey = (value: string): value is RegionKey =>
  regionRanges.some((region) => region.key === value);

export default function DiscoverScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; region?: string }>();

  const [query, setQuery] = useState(typeof params.q === "string" ? params.q : "");
  const [filtersOpen, setFiltersOpen] = useState(
    typeof params.region === "string" || false,
  );
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<RegionKey | "all">(
    typeof params.region === "string" && isRegionKey(params.region)
      ? params.region
      : "all",
  );
  const [rarity, setRarity] = useState<"all" | "legendary" | "mythical">("all");
  const [sortBy, setSortBy] = useState<SortKey>("id-asc");

  useEffect(() => {
    if (typeof params.q === "string") {
      setQuery(params.q);
    }

    if (typeof params.region === "string" && isRegionKey(params.region)) {
      setSelectedRegion(params.region);
      setFiltersOpen(true);
    }
  }, [params.q, params.region]);

  const deferredQuery = useDeferredValue(query);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = usePokemons();

  const pokemons = useMemo(
    () => data?.pages.flatMap((page) => page.results) || [],
    [data],
  );

  const filteredPokemons = useMemo(
    () =>
      filterAndSortPokemons(pokemons, {
        query: deferredQuery,
        types: selectedTypes,
        region: selectedRegion,
        rarity,
        sortBy,
      }),
    [deferredQuery, pokemons, rarity, selectedRegion, selectedTypes, sortBy],
  );

  const activeFiltersCount = getActiveFilterCount({
    types: selectedTypes,
    region: selectedRegion,
    rarity,
  });

  const toggleType = (type: string) => {
    setSelectedTypes((current) =>
      current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type],
    );
  };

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
            <View style={{ marginHorizontal: 12 }}>
              <Text style={{ color: "#102A43", fontSize: 30, fontWeight: "900" }}>
                Discover
              </Text>
              <Text style={{ color: "#64748B", marginTop: 8, lineHeight: 22 }}>
                Smart search, type filters, rarity filters, and regional browsing in one
                production-grade explorer.
              </Text>
            </View>

            <View style={{ marginTop: 18 }}>
              <SearchBar
                value={query}
                onChange={(value) => startTransition(() => setQuery(value))}
                onFilterPress={() => setFiltersOpen((current) => !current)}
                activeFiltersCount={activeFiltersCount}
              />
            </View>

            {filtersOpen ? (
              <View
                style={{
                  marginHorizontal: 12,
                  marginTop: 16,
                  backgroundColor: "#fff",
                  borderRadius: 28,
                  padding: 18,
                  shadowColor: "#1E293B",
                  shadowOpacity: 0.06,
                  shadowRadius: 14,
                  elevation: 4,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 14,
                  }}
                >
                  <Text style={{ color: "#102A43", fontSize: 18, fontWeight: "800" }}>
                    Smart Filters
                  </Text>

                  <TouchableOpacity
                    onPress={() => {
                      setSelectedTypes([]);
                      setSelectedRegion("all");
                      setRarity("all");
                      setSortBy("id-asc");
                    }}
                  >
                    <Text style={{ color: "#4C4B7D", fontWeight: "800" }}>Reset</Text>
                  </TouchableOpacity>
                </View>

                <Text style={{ color: "#64748B", fontWeight: "700", marginBottom: 10 }}>
                  Region
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {([{ key: "all", label: "All Regions" }] as const)
                    .concat(regionRanges.map((region) => ({ key: region.key, label: region.label })))
                    .map((region) => {
                      const active = selectedRegion === region.key;

                      return (
                        <TouchableOpacity
                          key={region.key}
                          onPress={() => setSelectedRegion(region.key as RegionKey | "all")}
                          style={{
                            paddingHorizontal: 14,
                            paddingVertical: 10,
                            borderRadius: 999,
                            backgroundColor: active ? "#102A43" : "#F3F4F6",
                            marginRight: 10,
                          }}
                        >
                          <Text
                            style={{
                              color: active ? "#fff" : "#475467",
                              fontWeight: "800",
                            }}
                          >
                            {region.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                </ScrollView>

                <Text
                  style={{
                    color: "#64748B",
                    fontWeight: "700",
                    marginTop: 18,
                    marginBottom: 10,
                  }}
                >
                  Type
                </Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                  {pokemonTypes.map((type) => {
                    const active = selectedTypes.includes(type);

                    return (
                      <TouchableOpacity
                        key={type}
                        onPress={() => toggleType(type)}
                        style={{
                          paddingHorizontal: 14,
                          paddingVertical: 9,
                          borderRadius: 999,
                          backgroundColor: active ? "#4C4B7D" : "#F3F4F6",
                        }}
                      >
                        <Text
                          style={{
                            color: active ? "#fff" : "#475467",
                            fontWeight: "800",
                          }}
                        >
                          {formatLabel(type)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text
                  style={{
                    color: "#64748B",
                    fontWeight: "700",
                    marginTop: 18,
                    marginBottom: 10,
                  }}
                >
                  Rarity
                </Text>
                <View style={{ flexDirection: "row", gap: 10 }}>
                  {(["all", "legendary", "mythical"] as const).map((value) => {
                    const active = rarity === value;

                    return (
                      <TouchableOpacity
                        key={value}
                        onPress={() => setRarity(value)}
                        style={{
                          paddingHorizontal: 14,
                          paddingVertical: 10,
                          borderRadius: 999,
                          backgroundColor: active ? "#102A43" : "#F3F4F6",
                        }}
                      >
                        <Text
                          style={{
                            color: active ? "#fff" : "#475467",
                            fontWeight: "800",
                          }}
                        >
                          {value === "all" ? "All" : formatLabel(value)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text
                  style={{
                    color: "#64748B",
                    fontWeight: "700",
                    marginTop: 18,
                    marginBottom: 10,
                  }}
                >
                  Sort
                </Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                  {sortOptions.map((option) => {
                    const active = sortBy === option.key;

                    return (
                      <TouchableOpacity
                        key={option.key}
                        onPress={() => setSortBy(option.key)}
                        style={{
                          paddingHorizontal: 14,
                          paddingVertical: 10,
                          borderRadius: 999,
                          backgroundColor: active ? "#4C4B7D" : "#F3F4F6",
                        }}
                      >
                        <Text
                          style={{
                            color: active ? "#fff" : "#475467",
                            fontWeight: "800",
                          }}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <View
              style={{
                marginHorizontal: 12,
                marginTop: 18,
                marginBottom: 6,
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <View>
                <Text style={{ color: "#102A43", fontSize: 22, fontWeight: "900" }}>
                  Results
                </Text>
                <Text style={{ color: "#64748B", marginTop: 4 }}>
                  {filteredPokemons.length} Pokemon matched your smart filters
                </Text>
              </View>

              <TouchableOpacity onPress={() => setFiltersOpen((current) => !current)}>
                <Text style={{ color: "#4C4B7D", fontWeight: "800" }}>
                  {filtersOpen ? "Hide" : "Show"} filters
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
}
