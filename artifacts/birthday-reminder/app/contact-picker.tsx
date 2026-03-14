import { Feather } from "@expo/vector-icons";
import * as Contacts from "expo-contacts";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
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

interface ContactItem {
  id: string;
  name: string;
  birthday?: { day?: number; month?: number; year?: number };
}

export default function ContactPickerScreen() {
  const { settings } = useApp();
  const lang = (settings.language || "en") as Language;
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [filtered, setFiltered] = useState<ContactItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const textColor = isDark ? Colors.textDark : Colors.text;
  const textSecondary = isDark ? Colors.textSecondaryDark : Colors.textSecondary;
  const surfaceColor = isDark ? Colors.surfaceDark : Colors.surface;
  const borderColor = isDark ? Colors.borderDark : Colors.border;
  const inputBg = isDark ? Colors.surfaceElevatedDark : Colors.surfaceElevated;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  useEffect(() => {
    loadContacts();
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(contacts);
    } else {
      const q = search.toLowerCase();
      setFiltered(contacts.filter(c => c.name.toLowerCase().includes(q)));
    }
  }, [search, contacts]);

  const loadContacts = async () => {
    try {
      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.Name, Contacts.Fields.Birthday],
        sort: Contacts.SortTypes.FirstName,
      });
      const mapped: ContactItem[] = data
        .filter(c => c.name)
        .map(c => ({
          id: c.id ?? Math.random().toString(),
          name: c.name ?? "",
          birthday: c.birthday
            ? {
                day: c.birthday.day,
                month: (c.birthday.month != null && c.birthday.month >= 0)
                  ? c.birthday.month + 1
                  : undefined,
                year: c.birthday.year,
              }
            : undefined,
        }));
      setContacts(mapped);
      setFiltered(mapped);
    } catch (e) {
      console.error("Error loading contacts:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectContact = (contact: ContactItem) => {
    const params: Record<string, string> = {
      prefillName: contact.name,
    };
    if (contact.birthday?.day) params.prefillDay = String(contact.birthday.day);
    if (contact.birthday?.month) params.prefillMonth = String(contact.birthday.month);
    if (contact.birthday?.year) params.prefillYear = String(contact.birthday.year);

    router.back();
    router.push({ pathname: "/add-event", params });
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      Colors.birthday, Colors.wedding, Colors.relationship,
      Colors.special, Colors.custom, Colors.primaryLight,
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Pressable style={styles.closeBtn} onPress={() => router.back()}>
          <Feather name="x" size={22} color={textSecondary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: textColor }]}>
          {t(lang, "selectContact")}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Search */}
      <View style={styles.searchArea}>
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
      </View>

      {loading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingBottom: bottomPad + 20 }}
          renderItem={({ item }) => {
            const avatarColor = getAvatarColor(item.name);
            return (
              <Pressable
                style={({ pressed }) => [
                  styles.contactItem,
                  {
                    backgroundColor: pressed
                      ? isDark ? Colors.surfaceElevatedDark : Colors.surfaceElevated
                      : "transparent",
                  },
                ]}
                onPress={() => handleSelectContact(item)}
              >
                <View style={[styles.avatar, { backgroundColor: avatarColor + "33" }]}>
                  <Text style={[styles.avatarText, { color: avatarColor }]}>
                    {getInitials(item.name)}
                  </Text>
                </View>
                <View style={styles.contactInfo}>
                  <Text style={[styles.contactName, { color: textColor }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  {item.birthday ? (
                    <Text style={[styles.contactBirthday, { color: Colors.primary }]}>
                      {item.birthday.month
                        ? `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][item.birthday.month - 1]} ${item.birthday.day ?? ""}${item.birthday.year ? `, ${item.birthday.year}` : ""}`
                        : "Birthday available"}
                    </Text>
                  ) : (
                    <Text style={[styles.contactBirthday, { color: textSecondary }]}>
                      No birthday saved
                    </Text>
                  )}
                </View>
                {item.birthday && (
                  <Feather name="gift" size={16} color={Colors.primary} />
                )}
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="users" size={36} color={textSecondary} />
              <Text style={[styles.emptyTitle, { color: textColor }]}>
                No contacts found
              </Text>
            </View>
          }
          ItemSeparatorComponent={() => (
            <View style={[styles.separator, { backgroundColor: borderColor }]} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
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
  searchArea: {
    paddingHorizontal: 20,
    paddingBottom: 8,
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
  loadingState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  contactInfo: {
    flex: 1,
    gap: 3,
  },
  contactName: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  contactBirthday: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  separator: {
    height: 1,
    marginLeft: 78,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
});
