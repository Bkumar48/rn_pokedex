import { Ionicons } from "@expo/vector-icons";
import type { StyleProp, ViewStyle } from "react-native";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  activeFiltersCount?: number;
  containerStyle?: StyleProp<ViewStyle>;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = "Name or number",
  onFilterPress,
  activeFiltersCount = 0,
  containerStyle,
}: SearchBarProps) {
  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        },
        containerStyle,
      ]}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "#EEF3F6",
          borderRadius: 18,
          paddingHorizontal: 14,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Ionicons name="search-outline" size={18} color="#64748B" />

        <TextInput
          placeholder={placeholder}
          value={value}
          onChangeText={onChange}
          placeholderTextColor="#94A3B8"
          style={{
            flex: 1,
            marginLeft: 10,
            color: "#0F172A",
            fontSize: 15,
          }}
        />
      </View>

      {onFilterPress ? (
        <TouchableOpacity
          onPress={onFilterPress}
          style={{
            width: 52,
            height: 52,
            borderRadius: 18,
            backgroundColor: activeFiltersCount ? "#4C4B7D" : "#5B5A88",
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "#1F2A44",
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 4,
          }}
        >
          <Ionicons name="options-outline" size={20} color="#fff" />

          {activeFiltersCount > 0 ? (
            <View
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                minWidth: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: "#fff",
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 4,
              }}
            >
              <Text
                style={{
                  color: "#4C4B7D",
                  fontSize: 11,
                  fontWeight: "800",
                }}
              >
                {activeFiltersCount}
              </Text>
            </View>
          ) : null}
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
