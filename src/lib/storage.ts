import type { Task, Note, Profile } from "./types";

const KEYS = {
  profile: "cst_profile",
  tasks: "cst_tasks",
  notes: "cst_notes",
  streak: "cst_streak",
};

const isClient = () => typeof window !== "undefined";

export const storage = {
  getProfile(): Profile | null {
    if (!isClient()) return null;
    const raw = localStorage.getItem(KEYS.profile);
    return raw ? JSON.parse(raw) : null;
  },
  setProfile(p: Profile) {
    if (!isClient()) return;
    localStorage.setItem(KEYS.profile, JSON.stringify(p));
  },
  getTasks(): Task[] {
    if (!isClient()) return [];
    const raw = localStorage.getItem(KEYS.tasks);
    return raw ? JSON.parse(raw) : [];
  },
  setTasks(t: Task[]) {
    if (!isClient()) return;
    localStorage.setItem(KEYS.tasks, JSON.stringify(t));
  },
  getNotes(): Note[] {
    if (!isClient()) return [];
    const raw = localStorage.getItem(KEYS.notes);
    return raw ? JSON.parse(raw) : [];
  },
  setNotes(n: Note[]) {
    if (!isClient()) return;
    localStorage.setItem(KEYS.notes, JSON.stringify(n));
  },
  getStreak(): { count: number; lastDay: string } {
    if (!isClient()) return { count: 0, lastDay: "" };
    const raw = localStorage.getItem(KEYS.streak);
    return raw ? JSON.parse(raw) : { count: 0, lastDay: "" };
  },
  setStreak(s: { count: number; lastDay: string }) {
    if (!isClient()) return;
    localStorage.setItem(KEYS.streak, JSON.stringify(s));
  },
  exportAll(): string {
    return JSON.stringify({
      profile: this.getProfile(),
      tasks: this.getTasks(),
      notes: this.getNotes(),
      streak: this.getStreak(),
      exportedAt: new Date().toISOString(),
    }, null, 2);
  },
  importAll(json: string) {
    const data = JSON.parse(json);
    if (data.profile) this.setProfile(data.profile);
    if (data.tasks) this.setTasks(data.tasks);
    if (data.notes) this.setNotes(data.notes);
    if (data.streak) this.setStreak(data.streak);
  },
};
