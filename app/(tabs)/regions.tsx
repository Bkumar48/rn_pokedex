import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getRegionByPokemonId, regionRanges } from "../../constants/pokedex";
import { usePokemons } from "../../hooks/usePokemons";

export default function RegionsScreen() {
  const router = useRouter();
  const { data } = usePokemons();

  const pokemons = useMemo(
    () => data?.pages.flatMap((page) => page.results) || [],
    [data],
  );

  const loadedByRegion = useMemo(
    () =>
      pokemons.reduce<Record<string, number>>((counts, pokemon) => {
        const region = getRegionByPokemonId(pokemon.id);

        if (region) {
          counts[region.key] = (counts[region.key] || 0) + 1;
        }

        return counts;
      }, {}),
    [pokemons],
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#EAF1F4" }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: "#102A43", fontSize: 30, fontWeight: "900" }}>
          Regions
        </Text>
        <Text style={{ color: "#64748B", marginTop: 8, lineHeight: 22 }}>
          Jump into regional Pokedex ranges and open filtered discovery views for each
          Pokemon world.
        </Text>

        <View style={{ marginTop: 22 }}>
          {regionRanges.map((region) => (
            <TouchableOpacity
              key={region.key}
              onPress={() =>
                router.push({
                  pathname: "/discover",
                  params: { region: region.key },
                })
              }
              style={{ marginBottom: 16 }}
            >
              <LinearGradient
                colors={[region.background, "#FFFFFF"]}
                style={{
                  borderRadius: 28,
                  padding: 20,
                  borderWidth: 1,
                  borderColor: "#FFFFFFAA",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View>
                    <Text
                      style={{
                        color: region.accent,
                        fontSize: 12,
                        fontWeight: "900",
                        letterSpacing: 1.1,
                      }}
                    >
                      REGION DEX
                    </Text>
                    <Text
                      style={{
                        color: "#102A43",
                        fontSize: 24,
                        fontWeight: "900",
                        marginTop: 8,
                      }}
                    >
                      {region.label}
                    </Text>
                    <Text style={{ color: "#64748B", marginTop: 8 }}>
                      #{region.start} - #{region.end}
                    </Text>
                  </View>

                  <View
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: 24,
                      backgroundColor: "#FFFFFFCC",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ color: "#102A43", fontSize: 24, fontWeight: "900" }}>
                      {loadedByRegion[region.key] || 0}
                    </Text>
                    <Text style={{ color: "#64748B", fontSize: 12 }}>loaded</Text>
                  </View>
                </View>

                <View
                  style={{
                    marginTop: 18,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: "#475467", fontWeight: "700" }}>
                    Open filtered regional explorer
                  </Text>
                  <Text style={{ color: region.accent, fontWeight: "900", fontSize: 18 }}>
                    →
                  </Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
