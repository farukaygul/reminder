import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { LANGUAGES, Language, t } from "@/constants/i18n";
import { useApp } from "@/context/AppContext";
import { ReminderTiming } from "@/types/event";
import { requestNotificationPermissions } from "@/utils/notifications";

const REMINDER_OPTIONS: { value: ReminderTiming; label: string }[] = [
  { value: "same_day", label: "sameDay" },
  { value: "one_day_before", label: "oneDayBefore" },
  { value: "three_days_before", label: "threeDaysBefore" },
  { value: "one_week_before", label: "oneWeekBefore" },
];

export default function SettingsScreen() {
  const { settings, updateSettings } = useApp();
  const lang = (settings.language || "en") as Language;
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showReminderPicker, setShowReminderPicker] = useState(false);

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const textColor = isDark ? Colors.textDark : Colors.text;
  const textSecondary = isDark ? Colors.textSecondaryDark : Colors.textSecondary;
  const surfaceColor = isDark ? Colors.surfaceDark : Colors.surface;
  const borderColor = isDark ? Colors.borderDark : Colors.border;
  const inputBg = isDark ? Colors.surfaceElevatedDark : Colors.surfaceElevated;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const currentLanguage = LANGUAGES.find(l => l.code === lang);

  const currentReminder = REMINDER_OPTIONS.find(
    r => r.value === settings.defaultReminderTiming
  );

  const handleToggleNotifications = async (value: boolean) => {
    if (value && Platform.OS !== "web") {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert(
          t(lang, "permissionRequired"),
          t(lang, "permissionRequiredDesc")
        );
        return;
      }
    }
    await updateSettings({ notificationsEnabled: value });
  };

  const getReminderLabel = (r: typeof REMINDER_OPTIONS[0]) => {
    return t(lang, r.label as any);
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topPad + 16, paddingBottom: bottomPad + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.screenTitle, { color: textColor }]}>
          {t(lang, "settings")}
        </Text>

        {/* Language */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: textSecondary }]}>
            {t(lang, "language").toUpperCase()}
          </Text>
          <Pressable
            style={[styles.settingRow, { backgroundColor: surfaceColor, borderColor }]}
            onPress={() => setShowLanguagePicker(!showLanguagePicker)}
          >
            <Feather name="globe" size={20} color={Colors.primary} />
            <Text style={[styles.settingLabel, { color: textColor }]}>
              {t(lang, "language")}
            </Text>
            <View style={styles.settingRight}>
              <Text style={[styles.settingValue, { color: textSecondary }]}>
                {currentLanguage?.nativeName}
              </Text>
              <Feather
                name={showLanguagePicker ? "chevron-up" : "chevron-down"}
                size={16}
                color={textSecondary}
              />
            </View>
          </Pressable>

          {showLanguagePicker && (
            <View style={[styles.pickerCard, { backgroundColor: surfaceColor, borderColor }]}>
              {LANGUAGES.map((language, idx) => (
                <Pressable
                  key={language.code}
                  style={[
                    styles.pickerItem,
                    idx < LANGUAGES.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: borderColor,
                    },
                    settings.language === language.code && {
                      backgroundColor: Colors.primary + "11",
                    },
                  ]}
                  onPress={() => {
                    updateSettings({ language: language.code });
                    setShowLanguagePicker(false);
                  }}
                >
                  <View style={styles.pickerItemContent}>
                    <Text style={[styles.pickerItemPrimary, { color: textColor }]}>
                      {language.nativeName}
                    </Text>
                    <Text style={[styles.pickerItemSub, { color: textSecondary }]}>
                      {language.name}
                    </Text>
                  </View>
                  {settings.language === language.code && (
                    <Feather name="check" size={18} color={Colors.primary} />
                  )}
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: textSecondary }]}>
            {t(lang, "notifications").toUpperCase()}
          </Text>

          <View style={[styles.settingRow, { backgroundColor: surfaceColor, borderColor }]}>
            <Feather name="bell" size={20} color={Colors.primary} />
            <Text style={[styles.settingLabel, { color: textColor }]}>
              {t(lang, "notificationsEnabled")}
            </Text>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: borderColor, true: Colors.primary }}
              thumbColor="#fff"
            />
          </View>

          {/* Default Reminder */}
          <Pressable
            style={[
              styles.settingRow,
              { backgroundColor: surfaceColor, borderColor },
              !settings.notificationsEnabled && styles.disabledRow,
            ]}
            onPress={() => settings.notificationsEnabled && setShowReminderPicker(!showReminderPicker)}
          >
            <Feather name="clock" size={20} color={settings.notificationsEnabled ? Colors.primary : textSecondary} />
            <Text style={[styles.settingLabel, { color: settings.notificationsEnabled ? textColor : textSecondary }]}>
              {t(lang, "defaultReminder")}
            </Text>
            <View style={styles.settingRight}>
              <Text style={[styles.settingValue, { color: textSecondary }]}>
                {currentReminder ? getReminderLabel(currentReminder) : ""}
              </Text>
              <Feather
                name={showReminderPicker ? "chevron-up" : "chevron-down"}
                size={16}
                color={textSecondary}
              />
            </View>
          </Pressable>

          {showReminderPicker && settings.notificationsEnabled && (
            <View style={[styles.pickerCard, { backgroundColor: surfaceColor, borderColor }]}>
              {REMINDER_OPTIONS.map((option, idx) => (
                <Pressable
                  key={option.value}
                  style={[
                    styles.pickerItem,
                    idx < REMINDER_OPTIONS.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: borderColor,
                    },
                    settings.defaultReminderTiming === option.value && {
                      backgroundColor: Colors.primary + "11",
                    },
                  ]}
                  onPress={() => {
                    updateSettings({ defaultReminderTiming: option.value });
                    setShowReminderPicker(false);
                  }}
                >
                  <Text style={[styles.pickerItemPrimary, { color: textColor }]}>
                    {getReminderLabel(option)}
                  </Text>
                  {settings.defaultReminderTiming === option.value && (
                    <Feather name="check" size={18} color={Colors.primary} />
                  )}
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: textSecondary }]}>
            ABOUT
          </Text>
          <View style={[styles.aboutCard, { backgroundColor: surfaceColor, borderColor }]}>
            <View style={[styles.aboutIcon, { backgroundColor: Colors.primary + "22" }]}>
              <Feather name="gift" size={24} color={Colors.primary} />
            </View>
            <View style={styles.aboutInfo}>
              <Text style={[styles.aboutAppName, { color: textColor }]}>Dayly</Text>
              <Text style={[styles.aboutVersion, { color: textSecondary }]}>
                Version 1.0.0
              </Text>
              <Text style={[styles.aboutDesc, { color: textSecondary }]}>
                Never forget a birthday or special day
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 4,
  },
  screenTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    marginBottom: 20,
  },
  section: {
    marginBottom: 24,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginLeft: 4,
    marginBottom: 4,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
  },
  disabledRow: {
    opacity: 0.5,
  },
  settingLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  settingRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  settingValue: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  pickerCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  pickerItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  pickerItemContent: {
    gap: 2,
  },
  pickerItemPrimary: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  pickerItemSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  aboutCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
  },
  aboutIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  aboutInfo: {
    flex: 1,
    gap: 2,
  },
  aboutAppName: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  aboutVersion: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  aboutDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
});
