import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { BirthdayEvent, AppSettings, ReminderTiming } from "@/types/event";
import { scheduleEventNotification, cancelNotification, requestNotificationPermissions } from "@/utils/notifications";

const EVENTS_KEY = "@dayly_events";
const SETTINGS_KEY = "@dayly_settings";

const defaultSettings: AppSettings = {
  language: "en",
  notificationsEnabled: true,
  defaultReminderTiming: "one_day_before",
};

type AppContextType = {
  events: BirthdayEvent[];
  settings: AppSettings;
  isLoading: boolean;
  addEvent: (event: BirthdayEvent) => Promise<void>;
  updateEvent: (event: BirthdayEvent) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<BirthdayEvent[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [eventsData, settingsData] = await Promise.all([
        AsyncStorage.getItem(EVENTS_KEY),
        AsyncStorage.getItem(SETTINGS_KEY),
      ]);

      if (eventsData) {
        setEvents(JSON.parse(eventsData));
      }
      if (settingsData) {
        setSettings({ ...defaultSettings, ...JSON.parse(settingsData) });
      }
    } catch (e) {
      console.error("Error loading data:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveEvents = async (newEvents: BirthdayEvent[]) => {
    await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(newEvents));
    setEvents(newEvents);
  };

  const addEvent = useCallback(async (event: BirthdayEvent) => {
    let notifId: string | undefined;
    if (settings.notificationsEnabled) {
      notifId = await scheduleEventNotification(event, settings.language);
    }
    const eventWithNotif = notifId ? { ...event, notificationId: notifId } : event;
    const newEvents = [...events, eventWithNotif];
    await saveEvents(newEvents);
  }, [events, settings]);

  const updateEvent = useCallback(async (event: BirthdayEvent) => {
    const existing = events.find(e => e.id === event.id);
    if (existing?.notificationId) {
      await cancelNotification(existing.notificationId);
    }

    let notifId: string | undefined;
    if (settings.notificationsEnabled) {
      notifId = await scheduleEventNotification(event, settings.language);
    }
    const eventWithNotif = notifId ? { ...event, notificationId: notifId } : event;
    const newEvents = events.map(e => e.id === event.id ? eventWithNotif : e);
    await saveEvents(newEvents);
  }, [events, settings]);

  const deleteEvent = useCallback(async (id: string) => {
    const event = events.find(e => e.id === id);
    if (event?.notificationId) {
      await cancelNotification(event.notificationId);
    }
    const newEvents = events.filter(e => e.id !== id);
    await saveEvents(newEvents);
  }, [events]);

  const updateSettings = useCallback(async (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    setSettings(updated);
  }, [settings]);

  return (
    <AppContext.Provider value={{ events, settings, isLoading, addEvent, updateEvent, deleteEvent, updateSettings }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
