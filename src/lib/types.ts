export type Priority = "low" | "medium" | "high" | "urgent";
export type Repeat = "never" | "daily" | "weekly" | "monthly";
export type CategoryKey =
  | "work_cat"
  | "personal"
  | "study"
  | "health"
  | "shopping"
  | "other";

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  done: boolean;
  category: CategoryKey;
  priority: Priority;
  dueDate?: string; // ISO date "yyyy-mm-dd"
  dueTime?: string; // "HH:mm"
  repeat: Repeat;
  tags: string[];
  subtasks: Subtask[];
  status: "todo" | "doing" | "done";
  createdAt: string;
  completedAt?: string;
  notified?: boolean;
}

export interface Note {
  id: string;
  content: string;
  color: string;
  createdAt: string;
}

export type AccentKey = "violet" | "indigo" | "emerald" | "rose" | "amber" | "sky";

export interface Profile {
  name: string;
  lang: "pt" | "en" | "fr";
  theme: "light" | "dark";
  onboarded: boolean;
  notifications: boolean;
  pomodoroSessions: number;
  achievements: string[];
  avatar?: string;        // base64 data URL
  wallpaper?: string;     // base64 data URL OR css color/gradient string
  wallpaperKind?: "none" | "color" | "image";
  accent?: AccentKey;
}

export const ACCENTS: Record<AccentKey, { primary: string; soft: string; gradient: string }> = {
  violet:  { primary: "oklch(0.55 0.18 285)", soft: "oklch(0.93 0.05 285)", gradient: "linear-gradient(135deg, oklch(0.6 0.2 285), oklch(0.65 0.18 320))" },
  indigo:  { primary: "oklch(0.5 0.2 265)",   soft: "oklch(0.93 0.05 265)", gradient: "linear-gradient(135deg, oklch(0.55 0.22 265), oklch(0.6 0.18 230))" },
  emerald: { primary: "oklch(0.6 0.15 160)",  soft: "oklch(0.93 0.05 160)", gradient: "linear-gradient(135deg, oklch(0.62 0.16 160), oklch(0.7 0.14 180))" },
  rose:    { primary: "oklch(0.62 0.2 15)",   soft: "oklch(0.93 0.05 15)",  gradient: "linear-gradient(135deg, oklch(0.65 0.22 15), oklch(0.7 0.18 350))" },
  amber:   { primary: "oklch(0.7 0.17 60)",   soft: "oklch(0.94 0.06 80)",  gradient: "linear-gradient(135deg, oklch(0.72 0.18 60), oklch(0.78 0.15 40))" },
  sky:     { primary: "oklch(0.6 0.15 230)",  soft: "oklch(0.93 0.05 230)", gradient: "linear-gradient(135deg, oklch(0.62 0.16 230), oklch(0.68 0.14 200))" },
};

export const WALLPAPER_PRESETS: { id: string; label: string; value: string }[] = [
  { id: "default", label: "Default", value: "" },
  { id: "peach",   label: "Pêssego",  value: "linear-gradient(160deg, oklch(0.95 0.04 50), oklch(0.97 0.02 80))" },
  { id: "mint",    label: "Menta",    value: "linear-gradient(160deg, oklch(0.95 0.05 160), oklch(0.97 0.02 180))" },
  { id: "sky",     label: "Céu",      value: "linear-gradient(160deg, oklch(0.94 0.05 230), oklch(0.97 0.02 210))" },
  { id: "lavender",label: "Lavanda",  value: "linear-gradient(160deg, oklch(0.94 0.05 295), oklch(0.97 0.02 320))" },
  { id: "sunset",  label: "Pôr-do-sol", value: "linear-gradient(160deg, oklch(0.92 0.07 30), oklch(0.94 0.05 350))" },
  { id: "midnight",label: "Meia-noite", value: "linear-gradient(160deg, oklch(0.25 0.04 270), oklch(0.18 0.03 250))" },
];


export const CATEGORY_COLORS: Record<CategoryKey, string> = {
  work_cat: "oklch(0.7 0.15 230)",
  personal: "oklch(0.7 0.18 320)",
  study: "oklch(0.75 0.15 80)",
  health: "oklch(0.72 0.16 150)",
  shopping: "oklch(0.7 0.18 30)",
  other: "oklch(0.65 0.04 270)",
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: "oklch(0.7 0.1 200)",
  medium: "oklch(0.75 0.15 80)",
  high: "oklch(0.7 0.18 30)",
  urgent: "oklch(0.62 0.22 27)",
};
