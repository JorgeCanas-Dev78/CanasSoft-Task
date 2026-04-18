import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";

const COLORS = ["oklch(0.92 0.06 80)", "oklch(0.9 0.08 320)", "oklch(0.9 0.08 200)", "oklch(0.9 0.08 150)", "oklch(0.92 0.07 30)"];

export function NotesView() {
  const { notes, addNote, updateNote, deleteNote, t } = useStore();
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState("");
  const [color, setColor] = useState(COLORS[0]);

  return (
    <div className="px-5 pt-6 pb-32">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("quickNotes")}</h1>
        <button onClick={() => setCreating(true)} className="h-10 w-10 rounded-full text-primary-foreground flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
          <Plus className="h-5 w-5" />
        </button>
      </div>

      <AnimatePresence>
        {creating && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 task-card p-4" style={{ background: color }}>
            <textarea autoFocus value={draft} onChange={e => setDraft(e.target.value)} placeholder={t("notePlaceholder")} rows={4}
              className="w-full bg-transparent focus:outline-none resize-none text-sm" />
            <div className="flex items-center justify-between mt-3">
              <div className="flex gap-1.5">
                {COLORS.map(c => (
                  <button key={c} onClick={() => setColor(c)} className={`h-6 w-6 rounded-full ${color === c ? "ring-2 ring-foreground/40" : ""}`} style={{ background: c }} />
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setCreating(false); setDraft(""); }} className="text-sm text-muted-foreground">{t("cancel")}</button>
                <button onClick={() => { if (draft.trim()) addNote(draft, color); setDraft(""); setCreating(false); }}
                  className="text-sm font-semibold text-primary">{t("save")}</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <AnimatePresence>
          {notes.map(n => (
            <motion.div key={n.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="task-card p-3 relative" style={{ background: n.color }}>
              <textarea value={n.content} onChange={e => updateNote(n.id, e.target.value)}
                className="w-full bg-transparent focus:outline-none resize-none text-sm min-h-[100px]" />
              <button onClick={() => deleteNote(n.id)} className="absolute top-2 right-2 opacity-50">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {notes.length === 0 && !creating && (
        <div className="task-card p-12 mt-6 text-center text-muted-foreground text-sm">{t("noTasks")}</div>
      )}
    </div>
  );
}
