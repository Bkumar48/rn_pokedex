import { useRouter } from "expo-router";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";

const formatLabel = (value: string) =>
  value
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export default function EvolutionChain({
  chain,
}: {
  chain: { name: string; url: string }[];
}) {
  const router = useRouter();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={{ flexDirection: "row", alignItems: "center", paddingRight: 12 }}>
        {chain.map((pokemon, index) => {
          const id = pokemon.url.split("/").filter(Boolean).pop();

          return (
            <View
              key={`${pokemon.name}-${id}`}
              style={{ flexDirection: "row", alignItems: "center" }}
            >
              <TouchableOpacity
                onPress={() => router.push(`/pokemon/${id}`)}
                style={{
                  width: 130,
                  backgroundColor: "#fff",
                  borderRadius: 24,
                  padding: 14,
                  alignItems: "center",
                  shadowColor: "#000",
                  shadowOpacity: 0.05,
                  shadowRadius: 10,
                  elevation: 3,
                }}
              >
                <Image
                  source={{
                    uri: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
                  }}
                  style={{ width: 84, height: 84 }}
                />

                <Text
                  style={{
                    marginTop: 10,
                    fontWeight: "700",
                    color: "#14213D",
                    textAlign: "center",
                  }}
                >
                  {formatLabel(pokemon.name)}
                </Text>

                <Text style={{ marginTop: 4, color: "#7B8794", fontSize: 12 }}>
                  #{String(id).padStart(3, "0")}
                </Text>
              </TouchableOpacity>

              {index !== chain.length - 1 && (
                <Text
                  style={{
                    marginHorizontal: 10,
                    color: "#98A2B3",
                    fontSize: 22,
                    fontWeight: "700",
                  }}
                >
                  →
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
