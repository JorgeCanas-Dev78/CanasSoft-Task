import { useStore } from "@/lib/store";
import { motion } from "framer-motion";
import { Flame, Target, CheckCircle2, TrendingUp } from "lucide-react";

export function HomeView({ onNavigate }: { onNavigate: (v: string) => void }) {
  const { profile, t, tasks, streak } = useStore();
  const today = new Date().toISOString().slice(0, 10);
  const todayTasks = tasks.filter(x => x.dueDate === today);
  const pendingToday = todayTasks.filter(x => !x.done);
  const completedToday = tasks.filter(x => x.completedAt?.slice(0, 10) === today);
  const hour = new Date().getHours();
  const greet = hour < 12 ? t("morning") : hour < 19 ? t("afternoon") : t("evening");

  const stats = [
    { icon: Flame, label: t("streak"), value: streak.count, suffix: t("days"), color: "oklch(0.7 0.18 30)" },
    { icon: CheckCircle2, label: t("completedToday"), value: completedToday.length, suffix: "", color: "oklch(0.7 0.15 150)" },
    { icon: Target, label: t("pending"), value: pendingToday.length, suffix: "", color: "oklch(0.7 0.18 285)" },
    { icon: TrendingUp, label: t("productivity"), value: tasks.length ? Math.round((tasks.filter(t => t.done).length / tasks.length) * 100) : 0, suffix: "%", color: "oklch(0.7 0.13 230)" },
  ];

  return (
    <div className="px-5 pt-6 pb-32">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm text-muted-foreground">{greet},</p>
        <h1 className="text-3xl font-bold mt-1">{profile.name} 👋</h1>
        <p className="text-muted-foreground text-sm mt-2">
          {pendingToday.length === 0 ? t("allDone") : `${pendingToday.length} ${t("tasksLeft")}`}
        </p>
      </motion.div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="task-card p-4"
          >
            <div className="h-10 w-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `color-mix(in oklab, ${s.color} 18%, transparent)`, color: s.color }}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold">{s.value}{s.suffix}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-lg">{t("today")}</h2>
          <button onClick={() => onNavigate("tasks")} className="text-sm text-primary font-semibold">→</button>
        </div>
        {todayTasks.length === 0 ? (
          <div className="task-card p-8 text-center text-muted-foreground text-sm">{t("noTasks")}</div>
        ) : (
          <div className="space-y-2">
            {todayTasks.slice(0, 4).map(t => (
              <div key={t.id} className="task-card p-3 flex items-center gap-3">
                <div className={`h-2 w-2 rounded-full ${t.done ? "bg-success" : "bg-primary"}`} />
                <span className={`flex-1 text-sm ${t.done ? "line-through text-muted-foreground" : ""}`}>{t.title}</span>
                {t.dueTime && <span className="text-xs text-muted-foreground">{t.dueTime}</span>}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
