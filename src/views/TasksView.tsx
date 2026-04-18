import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, LayoutList, Calendar as CalIcon, Columns3, ChevronDown } from "lucide-react";
import { useStore } from "@/lib/store";
import { TaskCard } from "@/components/TaskCard";
import { TaskEditor } from "@/components/TaskEditor";
import type { Task } from "@/lib/types";
import { format, parseISO } from "date-fns";

type Filter = "all" | "pending" | "completed";
type View = "list" | "calendar" | "kanban";

export function TasksView() {
  const { tasks, t } = useStore();
  const [filter, setFilter] = useState<Filter>("pending");
  const [view, setView] = useState<View>("list");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Task | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

  const filtered = useMemo(() => {
    let r = tasks;
    if (filter === "pending") r = r.filter(t => !t.done);
    if (filter === "completed") r = r.filter(t => t.done);
    if (search.trim()) {
      const s = search.toLowerCase();
      r = r.filter(t => t.title.toLowerCase().includes(s) || t.description?.toLowerCase().includes(s) || t.tags.some(tag => tag.toLowerCase().includes(s)));
    }
    return r;
  }, [tasks, filter, search]);

  const grouped = useMemo(() => {
    const g: Record<string, Task[]> = {};
    filtered.forEach(t => {
      const key = t.dueDate ?? "no-date";
      g[key] = g[key] ?? [];
      g[key].push(t);
    });
    return Object.entries(g).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const open = (task: Task | null) => { setEditing(task); setEditorOpen(true); };

  return (
    <div className="pb-32">
      <div className="sticky top-0 z-20 glass px-5 pt-6 pb-3 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t("tasks")}</h1>
          <div className="flex items-center gap-2">
            <button onClick={() => setView(view === "list" ? "calendar" : view === "calendar" ? "kanban" : "list")}
              className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
              {view === "list" ? <LayoutList className="h-4 w-4" /> : view === "calendar" ? <CalIcon className="h-4 w-4" /> : <Columns3 className="h-4 w-4" />}
            </button>
            <button onClick={() => open(null)} className="h-10 w-10 rounded-full text-primary-foreground flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t("search")}
            className="w-full bg-muted/60 rounded-full pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>

        <div className="segmented flex">
          {(["all", "pending", "completed"] as Filter[]).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition-all ${filter === f ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"}`}>
              {t(f)}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 mt-4">
        <AnimatePresence mode="wait">
          {view === "list" && (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {grouped.length === 0 ? (
                <div className="task-card p-12 text-center text-muted-foreground mt-8">{t("noTasks")}</div>
              ) : grouped.map(([date, items]) => (
                <div key={date} className="mb-5">
                  <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground">
                    <span>📁</span>
                    <span>{date === "no-date" ? "—" : format(parseISO(date), "EEE, d MMM")}</span>
                    <span className="opacity-60">({items.length})</span>
                    <ChevronDown className="h-4 w-4 ml-auto" />
                  </div>
                  <div className="space-y-3">
                    <AnimatePresence>
                      {items.map(task => <TaskCard key={task.id} task={task} onClick={() => open(task)} />)}
                    </AnimatePresence>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {view === "kanban" && (
            <motion.div key="kanban" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex gap-3 overflow-x-auto no-scrollbar -mx-5 px-5">
              {(["todo", "doing", "done"] as const).map(col => {
                const colTasks = filtered.filter(t => col === "done" ? t.done : col === "doing" ? t.status === "doing" && !t.done : !t.done && t.status !== "doing");
                return (
                  <div key={col} className="min-w-[260px] flex-shrink-0">
                    <h3 className="font-semibold text-sm mb-2 px-2">{t(col)} <span className="text-muted-foreground">({colTasks.length})</span></h3>
                    <div className="space-y-2">
                      {colTasks.map(task => <TaskCard key={task.id} task={task} onClick={() => open(task)} />)}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {view === "calendar" && (
            <motion.div key="cal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <CalendarMini tasks={filtered} onPick={(d) => setSearch(d)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <TaskEditor task={editing} open={editorOpen} onClose={() => setEditorOpen(false)} />
    </div>
  );
}

function CalendarMini({ tasks, onPick }: { tasks: Task[]; onPick: (d: string) => void }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const tasksByDay: Record<number, number> = {};
  tasks.forEach(t => {
    if (!t.dueDate) return;
    const d = parseISO(t.dueDate);
    if (d.getMonth() === month && d.getFullYear() === year) {
      tasksByDay[d.getDate()] = (tasksByDay[d.getDate()] ?? 0) + 1;
    }
  });

  return (
    <div className="task-card p-4">
      <h3 className="font-bold mb-3">{format(today, "MMMM yyyy")}</h3>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-2">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => (
          <button key={i} disabled={!d}
            onClick={() => d && onPick(`${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`)}
            className={`aspect-square rounded-lg text-sm font-medium relative ${d === today.getDate() ? "bg-primary text-primary-foreground" : d ? "hover:bg-muted" : ""}`}>
            {d}
            {d && tasksByDay[d] && (
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-accent" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
