export type EventType =
  | 'eat'
  | 'drink'
  | 'sleep'
  | 'poop'
  | 'pee'
  | 'exercise'
  | 'mood'
  | 'other';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface EatDetails {
  meal: MealType;
  food: string;
  calories: string;
}

export interface DrinkDetails {
  beverage: string;
  amount: string;
  notes: string;
}

export interface SleepDetails {
  startTime: string;
  endTime: string;
  hours: string;
}

export interface PeeDetails {
  notes: string;
}

export interface PoopDetails {
  notes: string;
}

export interface ExerciseDetails {
  type: string;
  durationMinutes: string;
  notes: string;
}

export interface MoodDetails {
  scale: number;
  notes: string;
}

export interface OtherDetails {
  text: string;
}

export type EventDetails =
  | { eat: EatDetails }
  | { drink: DrinkDetails }
  | { sleep: SleepDetails }
  | { pee: PeeDetails }
  | { poop: PoopDetails }
  | { exercise: ExerciseDetails }
  | { mood: MoodDetails }
  | { other: OtherDetails };

export interface HealthEvent {
  id: number;
  type: EventType;
  timestamp: number;
  details: string | null;
}

export interface HealthEventInsert {
  type: EventType;
  timestamp: number;
  details: string | null;
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  eat: 'Eat',
  drink: 'Drink',
  sleep: 'Sleep',
  poop: 'No. 2',
  pee: 'No. 1',
  exercise: 'Exercise',
  mood: 'Mood',
  other: 'Other',
};

export const MEAL_OPTIONS: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

/** Serialize event details to store in DB (JSON string). */
export function serializeDetails(type: EventType, details: EventDetails): string {
  const key = type as keyof EventDetails;
  const value = (details as Record<string, unknown>)[key];
  return JSON.stringify(value);
}

/** Parse details from DB; returns null if invalid. */
export function parseDetails(type: EventType, details: string | null): unknown {
  if (!details || !details.trim()) return null;
  try {
    return JSON.parse(details) as unknown;
  } catch {
    return null;
  }
}

/** Format details for display in history list. */
export function formatDetailsForDisplay(type: EventType, details: string | null): string {
  const parsed = parseDetails(type, details);
  if (parsed == null) return '';

  switch (type) {
    case 'eat': {
      const d = parsed as EatDetails;
      const parts = [d.meal || '', d.food || '', d.calories ? `${d.calories} cal` : ''].filter(Boolean);
      return parts.join(' · ');
    }
    case 'drink': {
      const d = parsed as DrinkDetails;
      const parts = [d.beverage || '', d.amount || '', (d.notes || '').trim()].filter(Boolean);
      return parts.join(' · ');
    }
    case 'sleep': {
      const d = parsed as SleepDetails;
      const parts = [];
      if (d.startTime) parts.push(`Start ${d.startTime}`);
      if (d.endTime) parts.push(`End ${d.endTime}`);
      if (d.hours) parts.push(`${d.hours} hrs`);
      return parts.join(' · ');
    }
    case 'pee': {
      const d = parsed as PeeDetails;
      return (d.notes || '').trim();
    }
    case 'poop': {
      const d = parsed as PoopDetails;
      return (d.notes || '').trim();
    }
    case 'exercise': {
      const d = parsed as ExerciseDetails;
      const parts = [d.type || '', d.durationMinutes ? `${d.durationMinutes} min` : '', (d.notes || '').trim()].filter(Boolean);
      return parts.join(' · ');
    }
    case 'mood': {
      const d = parsed as MoodDetails;
      const parts = [];
      if (d.scale != null) parts.push(`${d.scale}/5`);
      if ((d.notes || '').trim()) parts.push((d.notes as string).trim());
      return parts.join(' · ');
    }
    case 'other': {
      const d = parsed as OtherDetails;
      return (d.text || '').trim();
    }
    default:
      return typeof parsed === 'object' ? JSON.stringify(parsed) : String(parsed);
  }
}
