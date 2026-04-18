import { createContext, useContext, useEffect, useMemo, useState, useCallback, type ReactNode } from "react";
import { v4 as uuid } from "uuid";
import { storage } from "./storage";
import { translations, type Lang, type TKey } from "./i18n";
import type { Task, Note, Profile, Subtask } from "./types";

interface Ctx {
  profile: Profile;
  setProfile: (p: Profile) => void;
  t: (k: TKey) => string;
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  tasks: Task[];
  addTask: (t: Partial<Task>) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  toggleSubtask: (taskId: string, subId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  notes: Note[];
  addNote: (content: string, color?: string) => void;
  updateNote: (id: string, content: string) => void;
  deleteNote: (id: string) => void;
  streak: { count: number; lastDay: string };
  exportData: () => void;
  importData: (json: string) => void;
}

const StoreContext = createContext<Ctx | null>(null);

const DEFAULT_PROFILE: Profile = {
  name: "",
  lang: "pt",
  theme: "light",
  onboarded: false,
  notifications: false,
  pomodoroSessions: 0,
  achievements: [],
  accent: "violet",
  wallpaperKind: "none",
  wallpaper: "",
};

const todayKey = () => new Date().toISOString().slice(0, 10);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<Profile>(DEFAULT_PROFILE);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [streak, setStreakState] = useState({ count: 0, lastDay: "" });
  const [hydrated, setHydrated] = useState(false);

  // hydrate from localStorage on client only
  useEffect(() => {
    const p = storage.getProfile();
    if (p) setProfileState(p);
    setTasks(storage.getTasks());
    setNotes(storage.getNotes());
    setStreakState(storage.getStreak());
    setHydrated(true);
  }, []);

  // persist
  useEffect(() => { if (hydrated) storage.setProfile(profile); }, [profile, hydrated]);
  useEffect(() => { if (hydrated) storage.setTasks(tasks); }, [tasks, hydrated]);
  useEffect(() => { if (hydrated) storage.setNotes(notes); }, [notes, hydrated]);
  useEffect(() => { if (hydrated) storage.setStreak(streak); }, [streak, hydrated]);

  // theme class + accent + wallpaper
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", profile.theme === "dark");
    const accents: Record<string, { primary: string; soft: string; gradient: string }> = {
      violet:  { primary: "oklch(0.55 0.18 285)", soft: "oklch(0.93 0.05 285)", gradient: "linear-gradient(135deg, oklch(0.6 0.2 285), oklch(0.65 0.18 320))" },
      indigo:  { primary: "oklch(0.5 0.2 265)",   soft: "oklch(0.93 0.05 265)", gradient: "linear-gradient(135deg, oklch(0.55 0.22 265), oklch(0.6 0.18 230))" },
      emerald: { primary: "oklch(0.6 0.15 160)",  soft: "oklch(0.93 0.05 160)", gradient: "linear-gradient(135deg, oklch(0.62 0.16 160), oklch(0.7 0.14 180))" },
      rose:    { primary: "oklch(0.62 0.2 15)",   soft: "oklch(0.93 0.05 15)",  gradient: "linear-gradient(135deg, oklch(0.65 0.22 15), oklch(0.7 0.18 350))" },
      amber:   { primary: "oklch(0.7 0.17 60)",   soft: "oklch(0.94 0.06 80)",  gradient: "linear-gradient(135deg, oklch(0.72 0.18 60), oklch(0.78 0.15 40))" },
      sky:     { primary: "oklch(0.6 0.15 230)",  soft: "oklch(0.93 0.05 230)", gradient: "linear-gradient(135deg, oklch(0.62 0.16 230), oklch(0.68 0.14 200))" },
    };
    const a = accents[profile.accent ?? "violet"] ?? accents.violet;
    const root = document.documentElement.style;
    root.setProperty("--primary", a.primary);
    root.setProperty("--primary-soft", a.soft);
    root.setProperty("--ring", a.primary);
    root.setProperty("--gradient-primary", a.gradient);
    const body = document.body.style;
    if (profile.wallpaperKind === "image" && profile.wallpaper) {
      body.backgroundImage = `url(${profile.wallpaper})`;
      body.backgroundSize = "cover";
      body.backgroundPosition = "center";
      body.backgroundAttachment = "fixed";
    } else if (profile.wallpaperKind === "color" && profile.wallpaper) {
      body.backgroundImage = profile.wallpaper;
      body.backgroundSize = "cover";
      body.backgroundAttachment = "fixed";
    } else {
      body.backgroundImage = "";
    }
  }, [profile.theme, profile.accent, profile.wallpaper, profile.wallpaperKind]);

  const setProfile = useCallback((p: Profile) => setProfileState(p), []);

  const t = useCallback((k: TKey) => translations[profile.lang][k] ?? k, [profile.lang]);

  const setLang = useCallback((l: Lang) => setProfileState(p => ({ ...p, lang: l })), []);
  const toggleTheme = useCallback(() =>
    setProfileState(p => ({ ...p, theme: p.theme === "light" ? "dark" : "light" })), []);

  const addTask = useCallback((partial: Partial<Task>) => {
    const newTask: Task = {
      id: uuid(),
      title: partial.title ?? "",
      description: partial.description,
      done: false,
      category: partial.category ?? "personal",
      priority: partial.priority ?? "medium",
      dueDate: partial.dueDate,
      dueTime: partial.dueTime,
      repeat: partial.repeat ?? "never",
      tags: partial.tags ?? [],
      subtasks: partial.subtasks ?? [],
      status: "todo",
      createdAt: new Date().toISOString(),
    };
    setTasks(ts => [newTask, ...ts]);
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks(ts => ts.map(t => t.id === id ? { ...t, ...patch } : t));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(ts => ts.filter(t => t.id !== id));
  }, []);

  const updateStreak = useCallback(() => {
    const today = todayKey();
    setStreakState(s => {
      if (s.lastDay === today) return s;
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const count = s.lastDay === yesterday ? s.count + 1 : 1;
      return { count, lastDay: today };
    });
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks(ts => ts.map(t => {
      if (t.id !== id) return t;
      const done = !t.done;
      return {
        ...t,
        done,
        status: done ? "done" : "todo",
        completedAt: done ? new Date().toISOString() : undefined,
      };
    }));
    updateStreak();
  }, [updateStreak]);

  const toggleSubtask = useCallback((taskId: string, subId: string) => {
    setTasks(ts => ts.map(t => t.id === taskId ? {
      ...t,
      subtasks: t.subtasks.map(s => s.id === subId ? { ...s, done: !s.done } : s),
    } : t));
  }, []);

  const addSubtask = useCallback((taskId: string, title: string) => {
    const sub: Subtask = { id: uuid(), title, done: false };
    setTasks(ts => ts.map(t => t.id === taskId ? { ...t, subtasks: [...t.subtasks, sub] } : t));
  }, []);

  const addNote = useCallback((content: string, color = "oklch(0.92 0.06 80)") => {
    setNotes(ns => [{ id: uuid(), content, color, createdAt: new Date().toISOString() }, ...ns]);
  }, []);
  const updateNote = useCallback((id: string, content: string) => {
    setNotes(ns => ns.map(n => n.id === id ? { ...n, content } : n));
  }, []);
  const deleteNote = useCallback((id: string) => {
    setNotes(ns => ns.filter(n => n.id !== id));
  }, []);

  const exportData = useCallback(() => {
    const data = storage.exportAll();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `canassoft-task-backup-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const importData = useCallback((json: string) => {
    storage.importAll(json);
    const p = storage.getProfile();
    if (p) setProfileState(p);
    setTasks(storage.getTasks());
    setNotes(storage.getNotes());
    setStreakState(storage.getStreak());
  }, []);

  const value = useMemo<Ctx>(() => ({
    profile, setProfile, t, lang: profile.lang, setLang,
    theme: profile.theme, toggleTheme,
    tasks, addTask, updateTask, deleteTask, toggleTask,
    toggleSubtask, addSubtask,
    notes, addNote, updateNote, deleteNote,
    streak, exportData, importData,
  }), [profile, t, setProfile, setLang, toggleTheme, tasks, addTask, updateTask, deleteTask, toggleTask, toggleSubtask, addSubtask, notes, addNote, updateNote, deleteNote, streak, exportData, importData]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
