import React from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";
import { EventType } from "@/types/event";
import { getEventColor, getEventLightColor } from "@/utils/dateUtils";
import { Language, t } from "@/constants/i18n";

interface TypeBadgeProps {
  type: EventType;
  lang: Language;
  small?: boolean;
}

export function TypeBadge({ type, lang, small }: TypeBadgeProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const color = getEventColor(type);
  const lightColor = getEventLightColor(type);

  const getLabel = () => {
    switch (type) {
      case "birthday": return t(lang, "birthday");
      case "wedding_anniversary": return t(lang, "weddingAnniversary");
      case "relationship_anniversary": return t(lang, "relationshipAnniversary");
      case "special_day": return t(lang, "specialDay");
      case "custom": return t(lang, "customEvent");
    }
  };

  return (
    <View
      style={[
        styles.badge,
        small && styles.small,
        { backgroundColor: isDark ? color + "33" : lightColor },
      ]}
    >
      <Text
        style={[
          styles.label,
          small && styles.smallLabel,
          { color },
        ]}
      >
        {getLabel()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  small: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  smallLabel: {
    fontSize: 11,
  },
});
