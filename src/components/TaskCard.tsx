import { motion } from "framer-motion";
import { Check, Calendar, Clock, Repeat, Flag } from "lucide-react";
import type { Task } from "@/lib/types";
import { CATEGORY_COLORS, PRIORITY_COLORS } from "@/lib/types";
import { useStore } from "@/lib/store";

export function TaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const { toggleTask, t } = useStore();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="task-card p-4 flex gap-3 cursor-pointer"
      onClick={onClick}
    >
      <button
        onClick={(e) => { e.stopPropagation(); toggleTask(task.id); }}
        className="mt-0.5 h-6 w-6 shrink-0 rounded-full border-2 flex items-center justify-center transition-all"
        style={{
          borderColor: task.done ? "var(--success)" : "var(--border)",
          background: task.done ? "var(--success)" : "transparent",
        }}
      >
        {task.done && <Check className="h-4 w-4 text-white" strokeWidth={3} />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className={`font-semibold text-[15px] leading-tight ${task.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
            {task.title}
          </h3>
          <div className="h-2 w-2 rounded-full shrink-0 mt-1.5" style={{ background: PRIORITY_COLORS[task.priority] }} />
        </div>
        {task.description && (
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{task.description}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ background: `color-mix(in oklab, ${CATEGORY_COLORS[task.category]} 18%, transparent)`, color: CATEGORY_COLORS[task.category] }}>
            {t(task.category)}
          </span>
          {task.dueDate && (
            <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{task.dueDate}</span>
          )}
          {task.dueTime && (
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{task.dueTime}</span>
          )}
          {task.repeat !== "never" && <Repeat className="h-3 w-3" />}
          {task.subtasks.length > 0 && (
            <span>{task.subtasks.filter(s => s.done).length}/{task.subtasks.length}</span>
          )}
          {task.priority === "urgent" && <Flag className="h-3 w-3 text-destructive" />}
        </div>
      </div>
    </motion.div>
  );
}
