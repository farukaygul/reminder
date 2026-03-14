export type EventType =
  | "birthday"
  | "wedding_anniversary"
  | "relationship_anniversary"
  | "special_day"
  | "custom";

export type ReminderTiming =
  | "same_day"
  | "one_day_before"
  | "three_days_before"
  | "one_week_before"
  | "custom";

export interface BirthdayEvent {
  id: string;
  name: string;
  type: EventType;
  day: number;
  month: number;
  year?: number;
  reminderTiming: ReminderTiming;
  notes?: string;
  createdAt: string;
  notificationId?: string;
}

export interface AppSettings {
  language: string;
  notificationsEnabled: boolean;
  defaultReminderTiming: ReminderTiming;
}
