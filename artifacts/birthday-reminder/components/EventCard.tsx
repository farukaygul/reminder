import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Colors } from "@/constants/colors";
import { Language, t } from "@/constants/i18n";
import { BirthdayEvent } from "@/types/event";
import {
  getDaysUntilNextOccurrence,
  getEventColor,
  getEventLightColor,
  getMonthShort,
  getUpcomingAge,
} from "@/utils/dateUtils";

interface EventCardProps {
  event: BirthdayEvent;
  lang: Language;
  onPress: () => void;
}

function EventCardInner({ event, lang, onPress }: EventCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const scale = useSharedValue(1);

  const daysUntil = getDaysUntilNextOccurrence(event.day, event.month);
  const eventColor = getEventColor(event.type);
  const eventLightColor = getEventLightColor(event.type);
  const monthShort = getMonthShort(event.month);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const getDaysLabel = () => {
    if (daysUntil === 0) return t(lang, "today");
    if (daysUntil === 1) return t(lang, "tomorrow");
    return `${daysUntil} ${t(lang, "daysLeft")}`;
  };

  const getSubtitle = () => {
    if (event.year) {
      const upcomingAge = getUpcomingAge(event.year, event.month, event.day);
      if (event.type === "birthday") {
        return `${t(lang, "turnsAge")} ${upcomingAge}`;
      }
    }
    switch (event.type) {
      case "wedding_anniversary": return t(lang, "weddingAnniversary");
      case "relationship_anniversary": return t(lang, "relationshipAnniversary");
      case "special_day": return t(lang, "specialDay");
      case "custom": return t(lang, "customEvent");
      default: return t(lang, "birthday");
    }
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.card,
          animStyle,
          {
            backgroundColor: isDark ? Colors.surfaceDark : Colors.surface,
            borderColor: isDark ? Colors.borderDark : Colors.border,
          },
        ]}
      >
        <View
          style={[
            styles.dateBlock,
            { backgroundColor: isDark ? eventColor + "33" : eventLightColor },
          ]}
        >
          <Text style={[styles.dateDay, { color: eventColor }]}>{event.day}</Text>
          <Text style={[styles.dateMonth, { color: eventColor }]}>{monthShort}</Text>
        </View>

        <View style={styles.infoBlock}>
          <Text
            style={[
              styles.name,
              { color: isDark ? Colors.textDark : Colors.text },
            ]}
            numberOfLines={1}
          >
            {event.name}
          </Text>
          <Text
            style={[
              styles.subtitle,
              { color: isDark ? Colors.textSecondaryDark : Colors.textSecondary },
            ]}
          >
            {getSubtitle()}
          </Text>
        </View>

        <View style={styles.rightBlock}>
          <View
            style={[
              styles.daysChip,
              {
                backgroundColor: daysUntil === 0
                  ? eventColor
                  : isDark
                    ? eventColor + "22"
                    : eventLightColor,
              },
            ]}
          >
            <Text
              style={[
                styles.daysText,
                {
                  color: daysUntil === 0 ? "#fff" : eventColor,
                },
              ]}
            >
              {getDaysLabel()}
            </Text>
          </View>
          <Feather
            name="chevron-right"
            size={16}
            color={isDark ? Colors.textTertiaryDark : Colors.textTertiary}
            style={styles.chevron}
          />
        </View>
      </Animated.View>
    </Pressable>
  );
}

export function EventCard(props: EventCardProps) {
  return <EventCardInner {...props} />;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    gap: 12,
  },
  dateBlock: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  dateDay: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    lineHeight: 24,
  },
  dateMonth: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    lineHeight: 14,
  },
  infoBlock: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  rightBlock: {
    alignItems: "flex-end",
    gap: 4,
  },
  daysChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  daysText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  chevron: {
    marginTop: 2,
  },
});
