import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Trash2, Share2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Task, Priority, Repeat, CategoryKey } from "@/lib/types";
import { CATEGORY_COLORS, PRIORITY_COLORS } from "@/lib/types";
import { v4 as uuid } from "uuid";

const CATEGORIES: CategoryKey[] = ["work_cat", "personal", "study", "health", "shopping", "other"];
const PRIORITIES: Priority[] = ["low", "medium", "high", "urgent"];
const REPEATS: Repeat[] = ["never", "daily", "weekly", "monthly"];

interface Props {
  task: Task | null;
  open: boolean;
  onClose: () => void;
}

export function TaskEditor({ task, open, onClose }: Props) {
  const { addTask, updateTask, deleteTask, t, toggleSubtask } = useStore();
  const [draft, setDraft] = useState<Partial<Task>>({});
  const [newSub, setNewSub] = useState("");
  const [newTag, setNewTag] = useState("");

  useEffect(() => {
    if (open) {
      setDraft(task ?? {
        title: "", description: "", category: "personal", priority: "medium",
        repeat: "never", tags: [], subtasks: [],
      });
    }
  }, [open, task]);

  const save = () => {
    if (!draft.title?.trim()) return;
    if (task) updateTask(task.id, draft);
    else addTask(draft);
    onClose();
  };

  const share = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({
        title: draft.title,
        text: `${draft.title}${draft.description ? "\n" + draft.description : ""}`,
      });
    } catch {}
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />
          <motion.div
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-3xl no-scrollbar"
            style={{ background: "var(--surface-elevated)" }}
          >
            <div className="sticky top-0 flex items-center justify-between p-4 glass z-10">
              <button onClick={onClose} className="h-9 w-9 rounded-full bg-muted flex items-center justify-center"><X className="h-4 w-4" /></button>
              <h2 className="font-bold">{task ? t("edit") : t("addTask")}</h2>
              <button onClick={save} className="px-4 py-2 rounded-full text-sm font-semibold text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>{t("save")}</button>
            </div>

            <div className="p-5 space-y-5 pb-10">
              <input
                autoFocus
                value={draft.title ?? ""}
                onChange={e => setDraft({ ...draft, title: e.target.value })}
                placeholder={t("title")}
                className="w-full bg-transparent text-xl font-semibold focus:outline-none placeholder:text-muted-foreground"
              />
              <textarea
                value={draft.description ?? ""}
                onChange={e => setDraft({ ...draft, description: e.target.value })}
                placeholder={t("description")}
                rows={3}
                className="w-full bg-muted/50 rounded-2xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("category")}</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CATEGORIES.map(c => (
                    <button key={c} onClick={() => setDraft({ ...draft, category: c })}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${draft.category === c ? "scale-105" : ""}`}
                      style={{
                        background: draft.category === c ? CATEGORY_COLORS[c] : `color-mix(in oklab, ${CATEGORY_COLORS[c]} 15%, transparent)`,
                        color: draft.category === c ? "white" : CATEGORY_COLORS[c],
                      }}>
                      {t(c)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("priority")}</label>
                <div className="mt-2 flex gap-2">
                  {PRIORITIES.map(p => (
                    <button key={p} onClick={() => setDraft({ ...draft, priority: p })}
                      className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all`}
                      style={{
                        background: draft.priority === p ? PRIORITY_COLORS[p] : `color-mix(in oklab, ${PRIORITY_COLORS[p]} 12%, transparent)`,
                        color: draft.priority === p ? "white" : PRIORITY_COLORS[p],
                      }}>
                      {t(p)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("dueDate")}</label>
                  <input type="date" value={draft.dueDate ?? ""} onChange={e => setDraft({ ...draft, dueDate: e.target.value })}
                    className="mt-2 w-full bg-muted/50 rounded-xl p-3 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("dueTime")}</label>
                  <input type="time" value={draft.dueTime ?? ""} onChange={e => setDraft({ ...draft, dueTime: e.target.value })}
                    className="mt-2 w-full bg-muted/50 rounded-xl p-3 text-sm focus:outline-none" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("repeat")}</label>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {REPEATS.map(r => (
                    <button key={r} onClick={() => setDraft({ ...draft, repeat: r })}
                      className={`py-2 rounded-xl text-xs font-medium ${draft.repeat === r ? "bg-primary text-primary-foreground" : "bg-muted/50"}`}>
                      {t(r)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("tags")}</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(draft.tags ?? []).map(tag => (
                    <span key={tag} className="px-2 py-1 rounded-full bg-primary-soft text-primary text-xs font-medium flex items-center gap-1">
                      #{tag}
                      <button onClick={() => setDraft({ ...draft, tags: draft.tags?.filter(t => t !== tag) })}><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                  <input value={newTag} onChange={e => setNewTag(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && newTag.trim()) { setDraft({ ...draft, tags: [...(draft.tags ?? []), newTag.trim()] }); setNewTag(""); } }}
                    placeholder={t("addTag")} className="bg-muted/50 rounded-full px-3 py-1 text-xs focus:outline-none w-24" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("subtasks")}</label>
                <div className="mt-2 space-y-2">
                  {(draft.subtasks ?? []).map(s => (
                    <div key={s.id} className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (task) toggleSubtask(task.id, s.id);
                          else setDraft({ ...draft, subtasks: draft.subtasks?.map(x => x.id === s.id ? { ...x, done: !x.done } : x) });
                        }}
                        className={`h-5 w-5 rounded-md border flex items-center justify-center ${s.done ? "bg-success border-success" : "border-border"}`}
                      >
                        {s.done && <span className="text-white text-xs">✓</span>}
                      </button>
                      <span className={`flex-1 text-sm ${s.done ? "line-through text-muted-foreground" : ""}`}>{s.title}</span>
                      <button onClick={() => setDraft({ ...draft, subtasks: draft.subtasks?.filter(x => x.id !== s.id) })}>
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input value={newSub} onChange={e => setNewSub(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter" && newSub.trim()) { setDraft({ ...draft, subtasks: [...(draft.subtasks ?? []), { id: uuid(), title: newSub.trim(), done: false }] }); setNewSub(""); } }}
                      placeholder={t("addSubtask")} className="flex-1 bg-muted/50 rounded-xl px-3 py-2 text-sm focus:outline-none" />
                    <button onClick={() => { if (newSub.trim()) { setDraft({ ...draft, subtasks: [...(draft.subtasks ?? []), { id: uuid(), title: newSub.trim(), done: false }] }); setNewSub(""); } }}
                      className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center"><Plus className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>

              {task && (
                <div className="flex gap-2 pt-4">
                  <button onClick={share} className="flex-1 py-3 rounded-2xl bg-muted text-sm font-semibold flex items-center justify-center gap-2"><Share2 className="h-4 w-4" />{t("share")}</button>
                  <button onClick={() => { if (confirm(t("confirmDelete"))) { deleteTask(task.id); onClose(); } }}
                    className="flex-1 py-3 rounded-2xl bg-destructive/10 text-destructive text-sm font-semibold flex items-center justify-center gap-2">
                    <Trash2 className="h-4 w-4" />{t("delete")}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
