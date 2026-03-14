import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { BirthdayEvent, ReminderTiming } from "@/types/event";
import { getNextOccurrenceDate } from "@/utils/dateUtils";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

function getDaysBefore(timing: ReminderTiming): number {
  switch (timing) {
    case "same_day": return 0;
    case "one_day_before": return 1;
    case "three_days_before": return 3;
    case "one_week_before": return 7;
    default: return 1;
  }
}

function getEventLabel(event: BirthdayEvent, lang: string): { title: string; body: string } {
  const daysBefore = getDaysBefore(event.reminderTiming);

  switch (event.type) {
    case "birthday":
      if (daysBefore === 0) {
        return { title: "Birthday Today!", body: `Today is ${event.name}'s birthday!` };
      }
      return { title: "Upcoming Birthday", body: `${event.name}'s birthday is in ${daysBefore} day${daysBefore > 1 ? "s" : ""}!` };
    case "wedding_anniversary":
      if (daysBefore === 0) {
        return { title: "Anniversary Today!", body: `Today is ${event.name}'s wedding anniversary!` };
      }
      return { title: "Upcoming Anniversary", body: `${event.name}'s wedding anniversary is in ${daysBefore} day${daysBefore > 1 ? "s" : ""}!` };
    default:
      if (daysBefore === 0) {
        return { title: "Special Day Today!", body: `Today is ${event.name}!` };
      }
      return { title: "Upcoming Special Day", body: `${event.name} is in ${daysBefore} day${daysBefore > 1 ? "s" : ""}!` };
  }
}

export async function scheduleEventNotification(
  event: BirthdayEvent,
  lang: string
): Promise<string | undefined> {
  if (Platform.OS === "web") return undefined;

  try {
    const nextDate = getNextOccurrenceDate(event.day, event.month);
    const daysBefore = getDaysBefore(event.reminderTiming);
    const triggerDate = new Date(nextDate);
    triggerDate.setDate(triggerDate.getDate() - daysBefore);
    triggerDate.setHours(9, 0, 0, 0);

    const now = new Date();
    if (triggerDate <= now) {
      triggerDate.setFullYear(triggerDate.getFullYear() + 1);
    }

    const { title, body } = getEventLabel(event, lang);

    const id = await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });

    return id;
  } catch (e) {
    console.error("Error scheduling notification:", e);
    return undefined;
  }
}

export async function cancelNotification(notificationId: string): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (e) {
    console.error("Error cancelling notification:", e);
  }
}
