import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

import type { PokemonMove } from "../types/pokemon";

const formatLabel = (value: string) =>
  value
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const getLevelLabel = (level: number, method: string) => {
  if (method === "level-up") {
    return `Lv. ${level}`;
  }

  return "Special";
};

export default function MoveList({ moves }: { moves: PokemonMove[] }) {
  const [expandedMoves, setExpandedMoves] = useState<Record<string, boolean>>({});

  if (!moves.length) {
    return (
      <View
        style={{
          backgroundColor: "#fff",
          borderRadius: 24,
          padding: 18,
        }}
      >
        <Text style={{ color: "#667085" }}>No moves available.</Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 14 }}>
      {moves.map((move) => {
        const expanded = expandedMoves[move.name];
        const versions = expanded ? move.versions : move.versions.slice(0, 3);

        return (
          <View
            key={move.name}
            style={{
              backgroundColor: "#fff",
              borderRadius: 24,
              padding: 18,
              shadowColor: "#000",
              shadowOpacity: 0.05,
              shadowRadius: 10,
              elevation: 3,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 17,
                  fontWeight: "700",
                  color: "#14213D",
                  textTransform: "capitalize",
                  flex: 1,
                  paddingRight: 12,
                }}
              >
                {formatLabel(move.name)}
              </Text>

              <Text style={{ fontSize: 12, color: "#667085" }}>
                {move.versions.length} records
              </Text>
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {versions.map((version) => (
                <View
                  key={`${move.name}-${version.versionGroup}-${version.method}-${version.level}`}
                  style={{
                    minWidth: "47%",
                    flexGrow: 1,
                    backgroundColor: "#F4F7FB",
                    borderRadius: 18,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: "#243B53",
                      marginBottom: 4,
                    }}
                  >
                    {formatLabel(version.versionGroup)}
                  </Text>

                  <Text style={{ fontSize: 12, color: "#52606D" }}>
                    {formatLabel(version.method)}
                  </Text>

                  <Text style={{ fontSize: 11, color: "#7B8794", marginTop: 2 }}>
                    {getLevelLabel(version.level, version.method)}
                  </Text>
                </View>
              ))}
            </View>

            {move.versions.length > 3 ? (
              <TouchableOpacity
                onPress={() =>
                  setExpandedMoves((current) => ({
                    ...current,
                    [move.name]: !current[move.name],
                  }))
                }
                style={{ marginTop: 14 }}
              >
                <Text style={{ color: "#4C4B7D", fontWeight: "800" }}>
                  {expanded
                    ? "Show fewer versions"
                    : `Show all ${move.versions.length} versions`}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
