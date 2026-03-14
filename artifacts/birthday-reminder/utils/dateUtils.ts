import { BirthdayEvent } from "@/types/event";

export function getDaysUntilNextOccurrence(day: number, month: number): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let nextOccurrence = new Date(now.getFullYear(), month - 1, day);

  if (nextOccurrence < today) {
    nextOccurrence = new Date(now.getFullYear() + 1, month - 1, day);
  }

  const diff = nextOccurrence.getTime() - today.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function getNextOccurrenceDate(day: number, month: number): Date {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let nextOccurrence = new Date(now.getFullYear(), month - 1, day);

  if (nextOccurrence < today) {
    nextOccurrence = new Date(now.getFullYear() + 1, month - 1, day);
  }

  return nextOccurrence;
}

export function getAge(birthYear: number, birthMonth: number, birthDay: number): number {
  const now = new Date();
  const nextBirthday = getNextOccurrenceDate(birthDay, birthMonth);
  const birthdayThisYear = new Date(now.getFullYear(), birthMonth - 1, birthDay);
  const age = now.getFullYear() - birthYear;

  if (birthdayThisYear <= now) {
    return age;
  } else {
    return age - 1;
  }
}

export function getUpcomingAge(birthYear: number, birthMonth: number, birthDay: number): number {
  const now = new Date();
  const birthdayThisYear = new Date(now.getFullYear(), birthMonth - 1, birthDay);
  const daysUntil = getDaysUntilNextOccurrence(birthDay, birthMonth);

  if (daysUntil === 0) {
    return now.getFullYear() - birthYear;
  } else if (birthdayThisYear > now) {
    return now.getFullYear() - birthYear;
  } else {
    return now.getFullYear() + 1 - birthYear;
  }
}

export function isThisWeek(day: number, month: number): boolean {
  const daysUntil = getDaysUntilNextOccurrence(day, month);
  return daysUntil <= 7;
}

export function formatDate(day: number, month: number, year?: number): string {
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  if (year) {
    return `${monthNames[month - 1]} ${day}, ${year}`;
  }
  return `${monthNames[month - 1]} ${day}`;
}

export function getMonthShort(month: number): string {
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return monthNames[month - 1];
}

export function sortEventsByUpcoming(events: BirthdayEvent[]): BirthdayEvent[] {
  return [...events].sort((a, b) => {
    const daysA = getDaysUntilNextOccurrence(a.day, a.month);
    const daysB = getDaysUntilNextOccurrence(b.day, b.month);
    return daysA - daysB;
  });
}

export function getEventColor(type: string): string {
  switch (type) {
    case "birthday": return "#E8547A";
    case "wedding_anniversary": return "#9B59B6";
    case "relationship_anniversary": return "#E74C3C";
    case "special_day": return "#F39C12";
    case "custom": return "#3498DB";
    default: return "#E8547A";
  }
}

export function getEventLightColor(type: string): string {
  switch (type) {
    case "birthday": return "#FDEEF3";
    case "wedding_anniversary": return "#F5EAFB";
    case "relationship_anniversary": return "#FDEEEE";
    case "special_day": return "#FEF8E8";
    case "custom": return "#EAF4FD";
    default: return "#FDEEF3";
  }
}
