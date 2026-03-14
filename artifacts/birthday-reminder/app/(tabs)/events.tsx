import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { Language, t } from "@/constants/i18n";
import { useApp } from "@/context/AppContext";
import { EventCard } from "@/components/EventCard";
import { EventType } from "@/types/event";
import { sortEventsByUpcoming } from "@/utils/dateUtils";

type FilterType = "all" | EventType;

const FILTER_TYPES: FilterType[] = [
  "all",
  "birthday",
  "wedding_anniversary",
  "relationship_anniversary",
  "special_day",
  "custom",
];

function getFilterLabel(filter: FilterType, lang: Language): string {
  switch (filter) {
    case "all": return t(lang, "all");
    case "birthday": return t(lang, "birthday");
    case "wedding_anniversary": return t(lang, "weddingAnniversary");
    case "relationship_anniversary": return t(lang, "relationshipAnniversary");
    case "special_day": return t(lang, "specialDay");
    case "custom": return t(lang, "customEvent");
  }
}

export default function EventsScreen() {
  const { events, settings } = useApp();
  const lang = (settings.language || "en") as Language;
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  const filteredEvents = useMemo(() => {
    let result = sortEventsByUpcoming(events);
    if (activeFilter !== "all") {
      result = result.filter(e => e.type === activeFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(e => e.name.toLowerCase().includes(q));
    }
    return result;
  }, [events, activeFilter, search]);

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const textColor = isDark ? Colors.textDark : Colors.text;
  const textSecondary = isDark ? Colors.textSecondaryDark : Colors.textSecondary;
  const surfaceColor = isDark ? Colors.surfaceDark : Colors.surface;
  const borderColor = isDark ? Colors.borderDark : Colors.border;
  const inputBg = isDark ? Colors.surfaceElevatedDark : Colors.surfaceElevated;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={[styles.headerArea, { paddingTop: topPad + 16 }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.screenTitle, { color: textColor }]}>
            {t(lang, "allEvents")}
          </Text>
          <Pressable
            style={[styles.addBtn, { backgroundColor: Colors.primary }]}
            onPress={() => router.push("/add-event")}
          >
            <Feather name="plus" size={20} color="#fff" />
          </Pressable>
        </View>

        {/* Search */}
        <View style={[styles.searchBar, { backgroundColor: inputBg }]}>
          <Feather name="search" size={18} color={textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder={t(lang, "searchPlaceholder")}
            placeholderTextColor={textSecondary}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={18} color={textSecondary} />
            </Pressable>
          )}
        </View>

        {/* Filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTER_TYPES.map(filter => (
            <Pressable
              key={filter}
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    activeFilter === filter
                      ? Colors.primary
                      : isDark
                        ? Colors.surfaceElevatedDark
                        : Colors.surfaceElevated,
                  borderColor:
                    activeFilter === filter ? Colors.primary : borderColor,
                },
              ]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color:
                      activeFilter === filter
                        ? "#fff"
                        : isDark
                          ? Colors.textSecondaryDark
                          : Colors.textSecondary,
                  },
                ]}
              >
                {getFilterLabel(filter, lang)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* List */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: bottomPad + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filteredEvents.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: Colors.primaryLight + "22" }]}>
              <Feather name="calendar" size={32} color={Colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: textColor }]}>
              {t(lang, "noEventsFound")}
            </Text>
            <Pressable
              style={[styles.emptyBtn, { backgroundColor: Colors.primary }]}
              onPress={() => router.push("/add-event")}
            >
              <Feather name="plus" size={18} color="#fff" />
              <Text style={styles.emptyBtnText}>{t(lang, "addEvent")}</Text>
            </Pressable>
          </View>
        ) : (
          filteredEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              lang={lang}
              onPress={() => router.push(`/event-detail/${event.id}`)}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerArea: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  screenTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 4,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 4,
  },
  emptyBtnText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
