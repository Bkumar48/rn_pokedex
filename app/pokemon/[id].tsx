import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  type ReactNode,
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Image,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import EvolutionChain from "../../components/EvolutionChain";
import Loader from "../../components/Loader";
import MoveList from "../../components/MoveList";
import SearchBar from "../../components/SearchBar";
import { colorMap } from "../../constants/colors";
import { useEvolution } from "../../hooks/useEvolution";
import { usePokemonDetail } from "../../hooks/usePokemonDetail";
import { extractIdFromUrl, formatLabel } from "../../utils/pokemon";

const TABS = ["Overview", "Battle", "Moves", "Evolution", "Media"];
const moveMethodOptions = ["all", "level-up", "machine", "tutor", "egg"] as const;

const formatHeight = (value: number) => `${(value / 10).toFixed(1)} m`;
const formatWeight = (value: number) => `${(value / 10).toFixed(1)} kg`;

const getStatColor = (value: number) => {
  if (value >= 120) return "#12B76A";
  if (value >= 80) return "#2E90FA";
  if (value >= 50) return "#F79009";
  return "#F04438";
};

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <View
      style={{
        backgroundColor: "#fff",
        borderRadius: 24,
        padding: 18,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
        marginBottom: 16,
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: "800", color: "#14213D" }}>
        {title}
      </Text>

      {subtitle ? (
        <Text style={{ color: "#667085", marginTop: 6, marginBottom: 14 }}>
          {subtitle}
        </Text>
      ) : (
        <View style={{ height: 14 }} />
      )}

      {children}
    </View>
  );
}

function Pill({
  label,
  backgroundColor = "#EEF4FF",
  textColor = "#1D2939",
}: {
  label: string;
  backgroundColor?: string;
  textColor?: string;
}) {
  return (
    <View
      style={{
        backgroundColor,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
      }}
    >
      <Text
        style={{
          color: textColor,
          fontWeight: "700",
          fontSize: 12,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function FactTile({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        width: "48%",
        backgroundColor: "#F8FAFC",
        borderRadius: 18,
        padding: 14,
        marginBottom: 10,
      }}
    >
      <Text style={{ color: "#667085", fontSize: 12 }}>{label}</Text>
      <Text style={{ color: "#101828", fontWeight: "700", marginTop: 6 }}>
        {value}
      </Text>
    </View>
  );
}

function StatBar({
  label,
  value,
  effort,
}: {
  label: string;
  value: number;
  effort: number;
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 6,
        }}
      >
        <Text style={{ color: "#344054", fontWeight: "700" }}>
          {formatLabel(label)}
        </Text>
        <Text style={{ color: "#667085", fontSize: 12 }}>
          {value}
          {effort > 0 ? ` • EV ${effort}` : ""}
        </Text>
      </View>

      <View
        style={{
          height: 12,
          borderRadius: 999,
          backgroundColor: "#EAECF0",
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${Math.min(100, (value / 180) * 100)}%`,
            height: "100%",
            borderRadius: 999,
            backgroundColor: getStatColor(value),
          }}
        />
      </View>
    </View>
  );
}

function SpriteTile({ label, uri }: { label: string; uri: string | null }) {
  if (!uri) {
    return null;
  }

  return (
    <View
      style={{
        width: "48%",
        backgroundColor: "#F8FAFC",
        borderRadius: 20,
        padding: 12,
        marginBottom: 12,
        alignItems: "center",
      }}
    >
      <Image source={{ uri }} style={{ width: 96, height: 96 }} />
      <Text
        style={{
          marginTop: 10,
          fontSize: 12,
          color: "#475467",
          fontWeight: "700",
          textAlign: "center",
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export default function Detail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data, isLoading } = usePokemonDetail(Number(id));
  const { data: evolution, isLoading: isEvolutionLoading } = useEvolution(
    data?.evolutionUrl,
  );

  const [showShiny, setShowShiny] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [tabContainerHeight, setTabContainerHeight] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const [moveSearch, setMoveSearch] = useState("");
  const [moveMethod, setMoveMethod] =
    useState<(typeof moveMethodOptions)[number]>("all");
  const [visibleMovesCount, setVisibleMovesCount] = useState(12);

  const scale = useRef(new Animated.Value(0.94)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const deferredMoveSearch = useDeferredValue(moveSearch);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale]);

  const tabWidth = containerWidth ? (containerWidth - 8) / TABS.length : 0;

  useEffect(() => {
    setVisibleMovesCount(12);
  }, [deferredMoveSearch, moveMethod]);

  const handleTabPress = (index: number) => {
    setActiveTab(index);

    Animated.spring(translateX, {
      toValue: index * tabWidth,
      useNativeDriver: true,
    }).start();
  };

  const filteredMoves = useMemo(
    () =>
      (data?.moves || []).filter((move) => {
        const matchesSearch =
          !deferredMoveSearch ||
          move.name.includes(deferredMoveSearch.trim().toLowerCase());

        const matchesMethod =
          moveMethod === "all" ||
          move.versions.some((version) => version.method === moveMethod);

        return matchesSearch && matchesMethod;
      }),
    [data?.moves, deferredMoveSearch, moveMethod],
  );
  const displayedMoves = filteredMoves.slice(0, visibleMovesCount);

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F7FB" }}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Loader />
          <Text style={{ color: "#667085" }}>Loading Pokemon details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F7FB" }}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ color: "#667085" }}>Pokemon details not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const heroImage = showShiny
    ? data.sprites.officialArtworkShiny ||
      data.sprites.homeShiny ||
      data.sprites.shiny ||
      data.image
    : data.image || data.sprites.home || data.sprites.front;

  const totalStats = data.stats.reduce((sum, stat) => sum + stat.value, 0);
  const themeColor = colorMap[data.color] || "#E7EEF6";

  const flags = [
    data.isLegendary ? "Legendary" : null,
    data.isMythical ? "Mythical" : null,
    data.isBaby ? "Baby" : null,
  ].filter(Boolean) as string[];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F7FB" }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingVertical: 16,
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: "#fff",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 22 }}>←</Text>
          </TouchableOpacity>

          <View style={{ flex: 1, alignItems: "center", paddingHorizontal: 12 }}>
            <Text
              style={{
                fontSize: 28,
                fontWeight: "900",
                textTransform: "capitalize",
                color: "#14213D",
              }}
            >
              {formatLabel(data.name)}
            </Text>
            <Text style={{ color: "#667085", marginTop: 4 }}>
              #{String(data.id).padStart(3, "0")}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setShowShiny((current) => !current)}
            style={{
              backgroundColor: "#fff",
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 999,
            }}
          >
            <Text style={{ fontWeight: "700" }}>{showShiny ? "Normal" : "Shiny"}</Text>
          </TouchableOpacity>
        </View>

        <Animated.View
          style={{
            marginHorizontal: 20,
            transform: [{ scale }],
            opacity,
          }}
        >
          <LinearGradient
            colors={[themeColor, "#FFFFFF"]}
            style={{
              borderRadius: 32,
              paddingHorizontal: 24,
              paddingTop: 28,
              paddingBottom: 22,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: "#475467",
                fontWeight: "700",
                fontSize: 13,
                letterSpacing: 1.2,
              }}
            >
              {formatLabel(data.genus)}
            </Text>

            {heroImage ? (
              <Image
                source={{ uri: heroImage }}
                style={{ width: 250, height: 250, marginTop: 10 }}
              />
            ) : null}

            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 8,
                marginTop: 8,
              }}
            >
              {data.types.map((type) => (
                <Pill
                  key={type}
                  label={formatLabel(type)}
                  backgroundColor="#FFFFFFCC"
                />
              ))}
              {flags.map((flag) => (
                <Pill
                  key={flag}
                  label={flag}
                  backgroundColor="#14213D"
                  textColor="#fff"
                />
              ))}
            </View>

            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 10,
                marginTop: 16,
              }}
            >
              <Pill label={`Height ${formatHeight(data.height)}`} backgroundColor="#fff" />
              <Pill label={`Weight ${formatWeight(data.weight)}`} backgroundColor="#fff" />
              <Pill label={`Base XP ${data.baseExperience}`} backgroundColor="#fff" />
            </View>

            {data.cry ? (
              <TouchableOpacity
                onPress={() => Linking.openURL(data.cry!)}
                style={{
                  marginTop: 18,
                  backgroundColor: "#fff",
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 999,
                }}
              >
                <Text style={{ fontWeight: "700", color: "#14213D" }}>Open Cry Audio</Text>
              </TouchableOpacity>
            ) : null}
          </LinearGradient>
        </Animated.View>

        <View
          onLayout={(event) => {
            setTabContainerHeight(event.nativeEvent.layout.height);
            setContainerWidth(event.nativeEvent.layout.width);
          }}
          style={{
            marginHorizontal: 20,
            marginTop: 18,
            backgroundColor: "#E9EDF2",
            borderRadius: 22,
            padding: 4,
          }}
        >
          <Animated.View
            style={{
              position: "absolute",
              top: 4,
              left: 4,
              width: tabWidth,
              height: Math.max(0, tabContainerHeight - 8),
              backgroundColor: "#fff",
              borderRadius: 18,
              transform: [{ translateX }],
            }}
          />

          <View style={{ flexDirection: "row" }}>
            {TABS.map((tab, index) => (
              <TouchableOpacity
                key={tab}
                onPress={() => handleTabPress(index)}
                style={{
                  width: tabWidth,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 12,
                  zIndex: 1,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: activeTab === index ? "800" : "600",
                    color: activeTab === index ? "#14213D" : "#667085",
                  }}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ padding: 20, paddingBottom: 32 }}>
          {activeTab === 0 && (
            <>
              <SectionCard
                title="Pokedex Entry"
                subtitle="Core flavor text and species information"
              >
                <Text style={{ color: "#475467", lineHeight: 22 }}>{data.description}</Text>
              </SectionCard>

              <SectionCard
                title="Profile"
                subtitle="Species facts, encounter details, and training info"
              >
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                  }}
                >
                  <FactTile label="Category" value={formatLabel(data.genus)} />
                  <FactTile label="Generation" value={formatLabel(data.generation)} />
                  <FactTile label="Pokedex Order" value={String(data.order)} />
                  <FactTile label="Default Form" value={data.isDefault ? "Yes" : "No"} />
                  <FactTile label="Habitat" value={formatLabel(data.habitat)} />
                  <FactTile label="Shape" value={formatLabel(data.shape)} />
                  <FactTile label="Growth Rate" value={formatLabel(data.growthRate)} />
                  <FactTile label="Capture Rate" value={String(data.captureRate ?? "Unknown")} />
                  <FactTile
                    label="Base Happiness"
                    value={String(data.baseHappiness ?? "Unknown")}
                  />
                  <FactTile label="Color" value={formatLabel(data.color)} />
                </View>
              </SectionCard>

              <SectionCard
                title="Abilities"
                subtitle="Standard and hidden abilities for this Pokemon"
              >
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                  {data.abilities.map((ability) => (
                    <Pill
                      key={`${ability.name}-${ability.slot}`}
                      label={`${formatLabel(ability.name)} • Slot ${ability.slot}${
                        ability.hidden ? " • Hidden" : ""
                      }`}
                      backgroundColor={ability.hidden ? "#FFF1F3" : "#EEF4FF"}
                    />
                  ))}
                </View>
              </SectionCard>

              {data.heldItems.length ? (
                <SectionCard
                  title="Held Items"
                  subtitle="Items this Pokemon can hold in different game versions"
                >
                  <View style={{ gap: 12 }}>
                    {data.heldItems.map((heldItem) => (
                      <View
                        key={heldItem.name}
                        style={{
                          backgroundColor: "#F8FAFC",
                          borderRadius: 18,
                          padding: 14,
                        }}
                      >
                        <Text style={{ color: "#101828", fontWeight: "800" }}>
                          {formatLabel(heldItem.name)}
                        </Text>
                        <View
                          style={{
                            flexDirection: "row",
                            flexWrap: "wrap",
                            gap: 8,
                            marginTop: 10,
                          }}
                        >
                          {heldItem.versions.map((version) => (
                            <Pill
                              key={`${heldItem.name}-${version}`}
                              label={formatLabel(version)}
                              backgroundColor="#FFF7ED"
                            />
                          ))}
                        </View>
                      </View>
                    ))}
                  </View>
                </SectionCard>
              ) : null}

              <SectionCard title="Forms" subtitle="Available forms recorded by the API">
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                  {data.forms.map((form) => (
                    <TouchableOpacity
                      key={form.name}
                      onPress={() => Linking.openURL(form.url)}
                    >
                      <Pill
                        label={formatLabel(form.name)}
                        backgroundColor="#ECFDF3"
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </SectionCard>

              <SectionCard
                title="Varieties"
                subtitle="Alternate Pokemon records such as gendered or complete forms"
              >
                <View style={{ gap: 12 }}>
                  {data.varieties.map((variety) => {
                    const varietyId = extractIdFromUrl(variety.url);

                    return (
                      <TouchableOpacity
                        key={variety.url}
                        onPress={() => {
                          if (varietyId) {
                            router.push(`/pokemon/${varietyId}`);
                          } else {
                            Linking.openURL(variety.url);
                          }
                        }}
                        style={{
                          backgroundColor: "#F8FAFC",
                          borderRadius: 18,
                          padding: 14,
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <View style={{ flex: 1, paddingRight: 12 }}>
                          <Text style={{ color: "#101828", fontWeight: "800" }}>
                            {formatLabel(variety.name)}
                          </Text>
                          <Text style={{ color: "#64748B", marginTop: 4 }}>
                            {variety.isDefault ? "Default variety" : "Alternate variety"}
                          </Text>
                        </View>

                        <Text style={{ color: "#4C4B7D", fontWeight: "800" }}>
                          {varietyId ? "Open" : "Link"}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </SectionCard>

              <SectionCard
                title="Exploration"
                subtitle="Useful links from the live PokeAPI record"
              >
                <TouchableOpacity
                  onPress={() => Linking.openURL(data.encounterUrl)}
                  style={{
                    backgroundColor: "#F8FAFC",
                    borderRadius: 18,
                    padding: 14,
                  }}
                >
                  <Text style={{ color: "#101828", fontWeight: "800" }}>
                    Open Encounter Locations
                  </Text>
                  <Text style={{ color: "#667085", marginTop: 6 }}>
                    View the API endpoint for location encounter data.
                  </Text>
                </TouchableOpacity>
              </SectionCard>

              <SectionCard
                title="Game Appearances"
                subtitle={`${data.games.length} recorded game entries`}
              >
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                  {data.games.map((game) => (
                    <Pill
                      key={`${game.name}-${game.index}`}
                      label={`${formatLabel(game.name)} • #${game.index}`}
                      backgroundColor="#F9F5FF"
                    />
                  ))}
                </View>
              </SectionCard>
            </>
          )}

          {activeTab === 1 && (
            <>
              <SectionCard
                title="Base Stats"
                subtitle={`Total base stats: ${totalStats}`}
              >
                {data.stats.map((stat) => (
                  <StatBar
                    key={stat.name}
                    label={stat.name}
                    value={stat.value}
                    effort={stat.effort}
                  />
                ))}
              </SectionCard>

              <SectionCard
                title="Battle Snapshot"
                subtitle="Competitive and training-relevant metadata"
              >
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                  }}
                >
                  <FactTile label="Primary Type" value={formatLabel(data.types[0])} />
                  <FactTile
                    label="Secondary Type"
                    value={formatLabel(data.types[1] || "None")}
                  />
                  <FactTile
                    label="Ability Count"
                    value={String(data.abilities.length)}
                  />
                  <FactTile label="Move Count" value={String(data.moves.length)} />
                </View>

                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 6 }}>
                  <Pill label={`Legendary: ${data.isLegendary ? "Yes" : "No"}`} />
                  <Pill label={`Mythical: ${data.isMythical ? "Yes" : "No"}`} />
                  <Pill label={`Baby: ${data.isBaby ? "Yes" : "No"}`} />
                </View>
              </SectionCard>
            </>
          )}

          {activeTab === 2 && (
            <>
              <SectionCard
                title="Move Learnset"
                subtitle={`${filteredMoves.length} matched moves from ${data.moves.length} total`}
              >
                <Text style={{ color: "#475467", lineHeight: 22 }}>
                  Search by move name and filter by learn method. Results render in
                  smaller batches so the tab stays smooth.
                </Text>

                <View style={{ marginTop: 16 }}>
                  <SearchBar
                    value={moveSearch}
                    onChange={(value) => startTransition(() => setMoveSearch(value))}
                    placeholder="Search moves"
                    containerStyle={{ marginHorizontal: 0 }}
                  />
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingTop: 14 }}
                >
                  {moveMethodOptions.map((option) => {
                    const active = moveMethod === option;

                    return (
                      <TouchableOpacity
                        key={option}
                        onPress={() => setMoveMethod(option)}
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
                          {option === "all" ? "All Methods" : formatLabel(option)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </SectionCard>

              <MoveList moves={displayedMoves} />

              {filteredMoves.length > displayedMoves.length ? (
                <TouchableOpacity
                  onPress={() => setVisibleMovesCount((current) => current + 12)}
                  style={{
                    backgroundColor: "#102A43",
                    borderRadius: 18,
                    paddingVertical: 14,
                    alignItems: "center",
                    marginTop: 16,
                  }}
                >
                  <Text style={{ color: "#fff", fontWeight: "800" }}>
                    Load 12 more moves
                  </Text>
                </TouchableOpacity>
              ) : null}
            </>
          )}

          {activeTab === 3 && (
            <SectionCard
              title="Evolution Chain"
              subtitle="Tap a stage to jump directly to that Pokemon"
            >
              {isEvolutionLoading ? (
                <Loader />
              ) : evolution?.length ? (
                <EvolutionChain chain={evolution} />
              ) : (
                <Text style={{ color: "#667085" }}>
                  No evolution chain data is available.
                </Text>
              )}
            </SectionCard>
          )}

          {activeTab === 4 && (
            <>
              <SectionCard
                title="Artwork"
                subtitle="Official art and polished home sprites"
              >
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                  }}
                >
                  <SpriteTile label="Official Artwork" uri={data.sprites.officialArtwork} />
                  <SpriteTile
                    label="Official Artwork Shiny"
                    uri={data.sprites.officialArtworkShiny}
                  />
                  <SpriteTile label="Home Sprite" uri={data.sprites.home} />
                  <SpriteTile label="Home Shiny" uri={data.sprites.homeShiny} />
                  <SpriteTile label="Dream World" uri={data.sprites.dreamWorld} />
                </View>
              </SectionCard>

              <SectionCard
                title="Battle Sprites"
                subtitle="Front, back, and shiny combat views"
              >
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                  }}
                >
                  <SpriteTile label="Front" uri={data.sprites.front} />
                  <SpriteTile label="Back" uri={data.sprites.back} />
                  <SpriteTile label="Shiny Front" uri={data.sprites.shiny} />
                  <SpriteTile label="Shiny Back" uri={data.sprites.backShiny} />
                </View>
              </SectionCard>

              <SectionCard
                title="Special Media"
                subtitle="Animated and showdown-style assets when available"
              >
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                  }}
                >
                  <SpriteTile label="Showdown" uri={data.sprites.showdown} />
                  <SpriteTile label="Showdown Shiny" uri={data.sprites.showdownShiny} />
                </View>
              </SectionCard>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
