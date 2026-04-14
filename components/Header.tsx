import { View, Text } from "react-native";

export default function Header() {
  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 26, fontWeight: "900" }}>
        Pokédex
      </Text>

      <Text style={{ color: "#666", marginTop: 5 }}>
        Search Pokémon by name or number
      </Text>
    </View>
  );
}