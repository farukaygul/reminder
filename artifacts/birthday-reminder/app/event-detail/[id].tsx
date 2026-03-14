import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { Language, t } from "@/constants/i18n";
import { useApp } from "@/context/AppContext";
import { TypeBadge } from "@/components/TypeBadge";
import {
  formatDate,
  getDaysUntilNextOccurrence,
  getEventColor,
  getEventLightColor,
  getUpcomingAge,
} from "@/utils/dateUtils";

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { events, settings, deleteEvent } = useApp();
  const lang = (settings.language || "en") as Language;
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const event = events.find(e => e.id === id);

  if (!event) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Event not found</Text>
      </View>
    );
  }

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const textColor = isDark ? Colors.textDark : Colors.text;
  const textSecondary = isDark ? Colors.textSecondaryDark : Colors.textSecondary;
  const surfaceColor = isDark ? Colors.surfaceDark : Colors.surface;
  const borderColor = isDark ? Colors.borderDark : Colors.border;

  const eventColor = getEventColor(event.type);
  const eventLightColor = getEventLightColor(event.type);
  const daysUntil = getDaysUntilNextOccurrence(event.day, event.month);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const getDaysLabel = () => {
    if (daysUntil === 0) return t(lang, "today");
    if (daysUntil === 1) return t(lang, "tomorrow");
    return `${daysUntil} ${t(lang, "daysLeft")}`;
  };

  const handleDelete = async () => {
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    await deleteEvent(event.id);
    setShowDeleteModal(false);
    router.back();
  };

  const getAgeInfo = () => {
    if (!event.year) return null;
    const upcoming = getUpcomingAge(event.year, event.month, event.day);
    if (event.type === "birthday") {
      return `${t(lang, "turnsAge")} ${upcoming} ${t(lang, "years")}`;
    }
    return `${upcoming} ${t(lang, "anniversary")}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={textColor} />
        </Pressable>
        <View style={styles.headerActions}>
          <Pressable
            style={styles.actionBtn}
            onPress={() => router.push({ pathname: "/add-event", params: { id: event.id } })}
          >
            <Feather name="edit-2" size={20} color={Colors.primary} />
          </Pressable>
          <Pressable
            style={styles.actionBtn}
            onPress={() => setShowDeleteModal(true)}
          >
            <Feather name="trash-2" size={20} color={Colors.error} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero card */}
        <View
          style={[
            styles.heroCard,
            { backgroundColor: isDark ? eventColor + "22" : eventLightColor },
          ]}
        >
          <View style={[styles.heroDateCircle, { backgroundColor: eventColor }]}>
            <Text style={styles.heroDay}>{event.day}</Text>
            <Text style={styles.heroMonth}>
              {["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][event.month - 1]}
            </Text>
          </View>

          <Text style={[styles.heroName, { color: isDark ? Colors.textDark : Colors.text }]}>
            {event.name}
          </Text>

          <TypeBadge type={event.type} lang={lang} />

          <View style={[styles.daysUntilBadge, { backgroundColor: eventColor }]}>
            <Text style={styles.daysUntilText}>{getDaysLabel()}</Text>
          </View>

          {getAgeInfo() && (
            <Text style={[styles.ageInfo, { color: eventColor }]}>
              {getAgeInfo()}
            </Text>
          )}
        </View>

        {/* Details card */}
        <View style={[styles.detailsCard, { backgroundColor: surfaceColor, borderColor }]}>
          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: eventColor + "22" }]}>
              <Feather name="calendar" size={18} color={eventColor} />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: textSecondary }]}>
                {t(lang, "date")}
              </Text>
              <Text style={[styles.detailValue, { color: textColor }]}>
                {formatDate(event.day, event.month, event.year)}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: borderColor }]} />

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: Colors.primary + "22" }]}>
              <Feather name="bell" size={18} color={Colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: textSecondary }]}>
                {t(lang, "reminderTiming")}
              </Text>
              <Text style={[styles.detailValue, { color: textColor }]}>
                {(() => {
                  switch (event.reminderTiming) {
                    case "same_day": return t(lang, "sameDay");
                    case "one_day_before": return t(lang, "oneDayBefore");
                    case "three_days_before": return t(lang, "threeDaysBefore");
                    case "one_week_before": return t(lang, "oneWeekBefore");
                    default: return event.reminderTiming;
                  }
                })()}
              </Text>
            </View>
          </View>

          {event.notes && (
            <>
              <View style={[styles.divider, { backgroundColor: borderColor }]} />
              <View style={styles.detailRow}>
                <View style={[styles.detailIcon, { backgroundColor: Colors.warning + "22" }]}>
                  <Feather name="file-text" size={18} color={Colors.warning} />
                </View>
                <View style={styles.detailContent}>
                  <Text style={[styles.detailLabel, { color: textSecondary }]}>
                    {t(lang, "notes")}
                  </Text>
                  <Text style={[styles.detailValue, { color: textColor }]}>
                    {event.notes}
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>

        {/* Edit button */}
        <Pressable
          style={[styles.editButton, { backgroundColor: Colors.primary }]}
          onPress={() => router.push({ pathname: "/add-event", params: { id: event.id } })}
        >
          <Feather name="edit-2" size={18} color="#fff" />
          <Text style={styles.editButtonText}>{t(lang, "edit")}</Text>
        </Pressable>
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmModal, { backgroundColor: surfaceColor }]}>
            <View style={[styles.deleteIcon, { backgroundColor: Colors.error + "22" }]}>
              <Feather name="trash-2" size={28} color={Colors.error} />
            </View>
            <Text style={[styles.confirmTitle, { color: textColor }]}>
              {t(lang, "deleteConfirm")}
            </Text>
            <Text style={[styles.confirmDesc, { color: textSecondary }]}>
              {t(lang, "deleteConfirmDesc")}
            </Text>
            <View style={styles.confirmActions}>
              <Pressable
                style={[styles.confirmBtn, { backgroundColor: isDark ? Colors.surfaceElevatedDark : Colors.surfaceElevated }]}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={[styles.confirmBtnText, { color: textColor }]}>
                  {t(lang, "cancel")}
                </Text>
              </Pressable>
              <Pressable
                style={[styles.confirmBtn, { backgroundColor: Colors.error }]}
                onPress={handleDelete}
              >
                <Text style={[styles.confirmBtnText, { color: "#fff" }]}>
                  {t(lang, "confirm")}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  heroCard: {
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  heroDateCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  heroDay: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    lineHeight: 32,
  },
  heroMonth: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.9)",
    textTransform: "uppercase",
  },
  heroName: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  daysUntilBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 4,
  },
  daysUntilText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  ageInfo: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  detailsCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    padding: 16,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  detailContent: {
    flex: 1,
    gap: 3,
  },
  detailLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    lineHeight: 22,
  },
  divider: {
    height: 1,
    marginLeft: 70,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 16,
    padding: 16,
  },
  editButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  confirmModal: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 12,
    width: "100%",
    maxWidth: 320,
  },
  deleteIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  confirmTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  confirmDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  confirmActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
    width: "100%",
  },
  confirmBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  confirmBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
