import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { Language, t } from "@/constants/i18n";
import { useApp } from "@/context/AppContext";
import { EventCard } from "@/components/EventCard";
import {
  getDaysUntilNextOccurrence,
  isThisWeek,
  sortEventsByUpcoming,
  getEventColor,
} from "@/utils/dateUtils";

export default function HomeScreen() {
  const { events, settings } = useApp();
  const lang = (settings.language || "en") as Language;
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const { upcomingBirthdays, upcomingSpecialDays, thisWeekEvents, todayEvents } = useMemo(() => {
    const sorted = sortEventsByUpcoming(events);

    const birthdays = sorted
      .filter(e => e.type === "birthday")
      .slice(0, 3);

    const specials = sorted
      .filter(e => e.type !== "birthday")
      .slice(0, 3);

    const thisWeek = sorted
      .filter(e => isThisWeek(e.day, e.month))
      .slice(0, 5);

    const today = sorted.filter(e => getDaysUntilNextOccurrence(e.day, e.month) === 0);

    return {
      upcomingBirthdays: birthdays,
      upcomingSpecialDays: specials,
      thisWeekEvents: thisWeek,
      todayEvents: today,
    };
  }, [events]);

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const textColor = isDark ? Colors.textDark : Colors.text;
  const textSecondary = isDark ? Colors.textSecondaryDark : Colors.textSecondary;
  const surfaceColor = isDark ? Colors.surfaceDark : Colors.surface;
  const borderColor = isDark ? Colors.borderDark : Colors.border;

  const now = new Date();
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topPad + 16, paddingBottom: bottomPad + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: textSecondary }]}>{greeting}</Text>
            <Text style={[styles.appTitle, { color: textColor }]}>{t(lang, "appName")}</Text>
          </View>
          <Pressable
            style={[styles.addBtn, { backgroundColor: Colors.primary }]}
            onPress={() => router.push("/add-event")}
          >
            <Feather name="plus" size={22} color="#fff" />
          </Pressable>
        </View>

        {/* Today's events banner */}
        {todayEvents.length > 0 && (
          <View style={[styles.todayBanner, { backgroundColor: Colors.primary }]}>
            <Feather name="gift" size={18} color="#fff" />
            <Text style={styles.todayBannerText}>
              {todayEvents.length === 1
                ? `${todayEvents[0].name} — ${t(lang, "today")}!`
                : `${todayEvents.length} ${t(lang, "today")}!`}
            </Text>
          </View>
        )}

        {/* This Week */}
        {thisWeekEvents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>
                {t(lang, "thisWeekHeader")}
              </Text>
            </View>
            {thisWeekEvents.map(event => (
              <EventCard
                key={event.id}
                event={event}
                lang={lang}
                onPress={() => router.push(`/event-detail/${event.id}`)}
              />
            ))}
          </View>
        )}

        {/* Upcoming Birthdays */}
        {upcomingBirthdays.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>
                {t(lang, "upcomingBirthdays")}
              </Text>
              <Pressable onPress={() => router.push("/(tabs)/events")}>
                <Text style={[styles.seeAll, { color: Colors.primary }]}>
                  {t(lang, "all")}
                </Text>
              </Pressable>
            </View>
            {upcomingBirthdays.map(event => (
              <EventCard
                key={event.id}
                event={event}
                lang={lang}
                onPress={() => router.push(`/event-detail/${event.id}`)}
              />
            ))}
          </View>
        )}

        {/* Upcoming Special Days */}
        {upcomingSpecialDays.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>
                {t(lang, "upcomingSpecialDays")}
              </Text>
              <Pressable onPress={() => router.push("/(tabs)/events")}>
                <Text style={[styles.seeAll, { color: Colors.primary }]}>
                  {t(lang, "all")}
                </Text>
              </Pressable>
            </View>
            {upcomingSpecialDays.map(event => (
              <EventCard
                key={event.id}
                event={event}
                lang={lang}
                onPress={() => router.push(`/event-detail/${event.id}`)}
              />
            ))}
          </View>
        )}

        {/* Empty state */}
        {events.length === 0 && (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: Colors.primaryLight + "22" }]}>
              <Feather name="gift" size={36} color={Colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: textColor }]}>
              {t(lang, "noUpcomingEvents")}
            </Text>
            <Text style={[styles.emptyDesc, { color: textSecondary }]}>
              {t(lang, "noUpcomingEventsDesc")}
            </Text>
            <Pressable
              style={[styles.emptyBtn, { backgroundColor: Colors.primary }]}
              onPress={() => router.push("/add-event")}
            >
              <Feather name="plus" size={18} color="#fff" />
              <Text style={styles.emptyBtnText}>{t(lang, "addEvent")}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  appTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  todayBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  todayBannerText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  seeAll: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  emptyDesc: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  emptyBtnText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
