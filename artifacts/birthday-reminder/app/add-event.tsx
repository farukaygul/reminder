import { Feather } from "@expo/vector-icons";
import * as Contacts from "expo-contacts";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Modal,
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
import { BirthdayEvent, EventType, ReminderTiming } from "@/types/event";
import { getEventColor, getEventLightColor } from "@/utils/dateUtils";

const EVENT_TYPES: EventType[] = [
  "birthday",
  "wedding_anniversary",
  "relationship_anniversary",
  "special_day",
  "custom",
];

const REMINDER_OPTIONS: ReminderTiming[] = [
  "same_day",
  "one_day_before",
  "three_days_before",
  "one_week_before",
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export default function AddEventScreen() {
  const params = useLocalSearchParams<{ id?: string; prefillName?: string; prefillDay?: string; prefillMonth?: string; prefillYear?: string }>();
  const { events, settings, addEvent, updateEvent } = useApp();
  const lang = (settings.language || "en") as Language;
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const existingEvent = params.id ? events.find(e => e.id === params.id) : null;
  const isEditing = !!existingEvent;

  const [name, setName] = useState(existingEvent?.name ?? params.prefillName ?? "");
  const [type, setType] = useState<EventType>(existingEvent?.type ?? "birthday");
  const [day, setDay] = useState<number>(existingEvent?.day ?? (Number(params.prefillDay) || 1));
  const [month, setMonth] = useState<number>(existingEvent?.month ?? (Number(params.prefillMonth) || 1));
  const [year, setYear] = useState<number | undefined>(existingEvent?.year ?? (params.prefillYear ? Number(params.prefillYear) : undefined));
  const [reminder, setReminder] = useState<ReminderTiming>(existingEvent?.reminderTiming ?? (settings.defaultReminderTiming ?? "one_day_before"));
  const [notes, setNotes] = useState(existingEvent?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [importingContacts, setImportingContacts] = useState(false);

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const textColor = isDark ? Colors.textDark : Colors.text;
  const textSecondary = isDark ? Colors.textSecondaryDark : Colors.textSecondary;
  const surfaceColor = isDark ? Colors.surfaceDark : Colors.surface;
  const borderColor = isDark ? Colors.borderDark : Colors.border;
  const inputBg = isDark ? Colors.surfaceElevatedDark : Colors.surfaceElevated;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const daysInMonth = useMemo(() => {
    const leap = year ? (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) : true;
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return days[month - 1];
  }, [month, year]);

  useEffect(() => {
    if (day > daysInMonth) setDay(daysInMonth);
  }, [daysInMonth]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = t(lang, "fieldRequired");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const event: BirthdayEvent = {
      id: existingEvent?.id ?? generateId(),
      name: name.trim(),
      type,
      day,
      month,
      year: year || undefined,
      reminderTiming: reminder,
      notes: notes.trim() || undefined,
      createdAt: existingEvent?.createdAt ?? new Date().toISOString(),
    };

    if (isEditing) {
      await updateEvent(event);
    } else {
      await addEvent(event);
    }

    router.back();
  };

  const handleImportContacts = async () => {
    if (Platform.OS === "web") return;
    setImportingContacts(true);
    try {
      const { status, canAskAgain } = await Contacts.requestPermissionsAsync();
      if (status !== "granted") {
        if (!canAskAgain) {
          Alert.alert(t(lang, "permissionRequired"), t(lang, "permissionRequiredDesc"));
        }
        return;
      }
      router.push("/contact-picker");
    } finally {
      setImportingContacts(false);
    }
  };

  const getReminderLabel = (r: ReminderTiming) => {
    switch (r) {
      case "same_day": return t(lang, "sameDay");
      case "one_day_before": return t(lang, "oneDayBefore");
      case "three_days_before": return t(lang, "threeDaysBefore");
      case "one_week_before": return t(lang, "oneWeekBefore");
      default: return r;
    }
  };

  const getTypeLabel = (tp: EventType) => {
    switch (tp) {
      case "birthday": return t(lang, "birthday");
      case "wedding_anniversary": return t(lang, "weddingAnniversary");
      case "relationship_anniversary": return t(lang, "relationshipAnniversary");
      case "special_day": return t(lang, "specialDay");
      case "custom": return t(lang, "customEvent");
    }
  };

  const typeColor = getEventColor(type);
  const typeLightColor = getEventLightColor(type);

  const currentYearNum = new Date().getFullYear();
  const yearOptions = Array.from({ length: 121 }, (_, i) => currentYearNum - i);

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={[styles.headerArea, { paddingTop: topPad + 8 }]}>
        <Pressable style={styles.closeBtn} onPress={() => router.back()}>
          <Feather name="x" size={22} color={textSecondary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: textColor }]}>
          {isEditing ? t(lang, "editEvent") : t(lang, "addEventTitle")}
        </Text>
        <Pressable
          style={[styles.saveBtn, { backgroundColor: Colors.primary }]}
          onPress={handleSave}
        >
          <Text style={styles.saveBtnText}>{t(lang, "save")}</Text>
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Import from Contacts */}
        {Platform.OS !== "web" && !isEditing && (
          <Pressable
            style={[styles.importBtn, { backgroundColor: isDark ? typeColor + "22" : typeLightColor, borderColor: typeColor + "44" }]}
            onPress={handleImportContacts}
          >
            <Feather name="users" size={18} color={typeColor} />
            <Text style={[styles.importBtnText, { color: typeColor }]}>
              {importingContacts ? t(lang, "importingContacts") : t(lang, "importFromContacts")}
            </Text>
          </Pressable>
        )}

        {/* Name */}
        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: textSecondary }]}>
            {t(lang, "name")}
          </Text>
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: inputBg,
                color: textColor,
                borderColor: errors.name ? Colors.error : "transparent",
                borderWidth: errors.name ? 1 : 0,
              },
            ]}
            placeholder={t(lang, "namePlaceholder")}
            placeholderTextColor={textSecondary}
            value={name}
            onChangeText={v => { setName(v); setErrors(prev => ({ ...prev, name: "" })); }}
          />
          {errors.name ? (
            <Text style={styles.errorText}>{errors.name}</Text>
          ) : null}
        </View>

        {/* Event Type */}
        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: textSecondary }]}>
            {t(lang, "eventType")}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeRow}>
            {EVENT_TYPES.map(tp => {
              const c = getEventColor(tp);
              const lc = getEventLightColor(tp);
              const isSelected = type === tp;
              return (
                <Pressable
                  key={tp}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: isSelected
                        ? c
                        : isDark ? c + "22" : lc,
                      borderColor: c,
                    },
                  ]}
                  onPress={() => setType(tp)}
                >
                  <Text style={[styles.typeChipText, { color: isSelected ? "#fff" : c }]}>
                    {getTypeLabel(tp)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Date */}
        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: textSecondary }]}>
            {t(lang, "date")}
          </Text>
          <Pressable
            style={[styles.datePickerBtn, { backgroundColor: inputBg }]}
            onPress={() => setShowDatePicker(true)}
          >
            <Feather name="calendar" size={18} color={typeColor} />
            <Text style={[styles.datePickerText, { color: textColor }]}>
              {MONTHS[month - 1]} {day}{year ? `, ${year}` : ""}
            </Text>
            <Feather name="chevron-down" size={16} color={textSecondary} />
          </Pressable>
        </View>

        {/* Reminder */}
        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: textSecondary }]}>
            {t(lang, "reminderTiming")}
          </Text>
          <View style={styles.reminderRow}>
            {REMINDER_OPTIONS.map(r => (
              <Pressable
                key={r}
                style={[
                  styles.reminderChip,
                  {
                    backgroundColor: reminder === r
                      ? Colors.primary
                      : isDark ? Colors.surfaceElevatedDark : Colors.surfaceElevated,
                    borderColor: reminder === r ? Colors.primary : borderColor,
                  },
                ]}
                onPress={() => setReminder(r)}
              >
                <Text style={[styles.reminderChipText, { color: reminder === r ? "#fff" : textSecondary }]}>
                  {getReminderLabel(r)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: textSecondary }]}>
            {t(lang, "notes")}
          </Text>
          <TextInput
            style={[styles.notesInput, { backgroundColor: inputBg, color: textColor }]}
            placeholder={t(lang, "notesPlaceholder")}
            placeholderTextColor={textSecondary}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      {/* Date Picker Modal */}
      <Modal
        visible={showDatePicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowDatePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dateModal, { backgroundColor: surfaceColor }]}>
            <View style={styles.dateModalHeader}>
              <Text style={[styles.dateModalTitle, { color: textColor }]}>
                {t(lang, "selectDate")}
              </Text>
              <Pressable onPress={() => setShowDatePicker(false)}>
                <Feather name="check" size={22} color={Colors.primary} />
              </Pressable>
            </View>

            <View style={styles.dateSelectors}>
              {/* Month */}
              <View style={styles.dateSelectorCol}>
                <Text style={[styles.dateSelectorLabel, { color: textSecondary }]}>Month</Text>
                <ScrollView style={styles.dateSelectorScroll} showsVerticalScrollIndicator={false}>
                  {MONTHS.map((m, idx) => (
                    <Pressable
                      key={idx}
                      style={[
                        styles.dateSelectorItem,
                        month === idx + 1 && { backgroundColor: Colors.primary + "22" },
                      ]}
                      onPress={() => setMonth(idx + 1)}
                    >
                      <Text style={[
                        styles.dateSelectorText,
                        { color: month === idx + 1 ? Colors.primary : textColor },
                        month === idx + 1 && { fontFamily: "Inter_700Bold" },
                      ]}>
                        {m.slice(0, 3)}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              {/* Day */}
              <View style={styles.dateSelectorCol}>
                <Text style={[styles.dateSelectorLabel, { color: textSecondary }]}>Day</Text>
                <ScrollView style={styles.dateSelectorScroll} showsVerticalScrollIndicator={false}>
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => (
                    <Pressable
                      key={d}
                      style={[
                        styles.dateSelectorItem,
                        day === d && { backgroundColor: Colors.primary + "22" },
                      ]}
                      onPress={() => setDay(d)}
                    >
                      <Text style={[
                        styles.dateSelectorText,
                        { color: day === d ? Colors.primary : textColor },
                        day === d && { fontFamily: "Inter_700Bold" },
                      ]}>
                        {d}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              {/* Year (optional) */}
              <View style={styles.dateSelectorCol}>
                <Text style={[styles.dateSelectorLabel, { color: textSecondary }]}>Year</Text>
                <ScrollView style={styles.dateSelectorScroll} showsVerticalScrollIndicator={false}>
                  <Pressable
                    style={[
                      styles.dateSelectorItem,
                      !year && { backgroundColor: Colors.primary + "22" },
                    ]}
                    onPress={() => setYear(undefined)}
                  >
                    <Text style={[
                      styles.dateSelectorText,
                      { color: !year ? Colors.primary : textSecondary },
                      !year && { fontFamily: "Inter_700Bold" },
                    ]}>
                      —
                    </Text>
                  </Pressable>
                  {yearOptions.map(y => (
                    <Pressable
                      key={y}
                      style={[
                        styles.dateSelectorItem,
                        year === y && { backgroundColor: Colors.primary + "22" },
                      ]}
                      onPress={() => setYear(y)}
                    >
                      <Text style={[
                        styles.dateSelectorText,
                        { color: year === y ? Colors.primary : textColor },
                        year === y && { fontFamily: "Inter_700Bold" },
                      ]}>
                        {y}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerArea: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  saveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 20,
  },
  importBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
  },
  importBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  field: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginLeft: 4,
  },
  textInput: {
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  errorText: {
    color: Colors.error,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginLeft: 4,
  },
  typeRow: {
    gap: 8,
    paddingBottom: 4,
  },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  typeChipText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  datePickerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    padding: 14,
  },
  datePickerText: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  reminderRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  reminderChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  reminderChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  notesInput: {
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    minHeight: 100,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  dateModal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  dateModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  dateModalTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  dateSelectors: {
    flexDirection: "row",
    gap: 8,
    height: 240,
  },
  dateSelectorCol: {
    flex: 1,
    gap: 4,
  },
  dateSelectorLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    textAlign: "center",
    marginBottom: 4,
  },
  dateSelectorScroll: {
    flex: 1,
  },
  dateSelectorItem: {
    padding: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  dateSelectorText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
});
