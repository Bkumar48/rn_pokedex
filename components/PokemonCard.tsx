import { Image, Text, TouchableOpacity, View } from "react-native";

import { colorMap } from "../constants/colors";
import { typeColorMap } from "../constants/pokedex";
import type { PokemonListItem } from "../types/pokemon";
import { formatLabel } from "../utils/pokemon";

export default function PokemonCard({
  item,
  onPress,
}: {
  item: PokemonListItem;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flex: 1,
        margin: 6,
        borderRadius: 24,
        backgroundColor: "#fff",
        overflow: "hidden",
        shadowColor: "#1E293B",
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 6,
      }}
    >
      <View
        style={{
          backgroundColor: colorMap[item.color] || "#EEF2F7",
          paddingHorizontal: 14,
          paddingTop: 14,
          paddingBottom: 10,
          minHeight: 165,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#475467", fontWeight: "700", fontSize: 12 }}>
            #{item.id.toString().padStart(3, "0")}
          </Text>

          {item.isLegendary || item.isMythical ? (
            <View
              style={{
                backgroundColor: "#FFFFFFAA",
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 999,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "800", color: "#1F2937" }}>
                {item.isMythical ? "Mythical" : "Legendary"}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={{ alignItems: "center", marginTop: 6 }}>
          <Image source={{ uri: item.image }} style={{ width: 128, height: 128 }} />
        </View>
      </View>

      <View style={{ paddingHorizontal: 14, paddingVertical: 14 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "800",
            color: "#0F172A",
            textTransform: "capitalize",
          }}
        >
          {formatLabel(item.name)}
        </Text>

        <Text style={{ color: "#64748B", marginTop: 4, fontSize: 12 }}>
          {formatLabel(item.genus)}
        </Text>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
          {item.types.map((type) => (
            <View
              key={`${item.id}-${type}`}
              style={{
                backgroundColor: typeColorMap[type] || "#E5E7EB",
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 999,
              }}
            >
              <Text style={{ color: "#334155", fontSize: 11, fontWeight: "700" }}>
                {formatLabel(type)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
}
