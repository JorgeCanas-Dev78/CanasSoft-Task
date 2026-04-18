import { useStore } from "@/lib/store";
import { useMemo } from "react";
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip, Cell } from "recharts";
import { motion } from "framer-motion";
import { Award, Flame, Target, Zap } from "lucide-react";
import { CATEGORY_COLORS } from "@/lib/types";

export function StatsView() {
  const { tasks, t, streak, profile } = useStore();

  const last7 = useMemo(() => {
    const arr: { day: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const count = tasks.filter(t => t.completedAt?.slice(0, 10) === key).length;
      arr.push({ day: ["S","M","T","W","T","F","S"][d.getDay()], count });
    }
    return arr;
  }, [tasks]);

  const byCategory = useMemo(() => {
    const m: Record<string, number> = {};
    tasks.filter(t => t.done).forEach(t => { m[t.category] = (m[t.category] ?? 0) + 1; });
    return Object.entries(m).map(([k, v]) => ({ name: t(k as any), value: v, color: CATEGORY_COLORS[k as keyof typeof CATEGORY_COLORS] }));
  }, [tasks, t]);

  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const productivity = total ? Math.round((done / total) * 100) : 0;

  const achievements = [
    { id: "first", icon: Target, label: t("firstTask"), unlocked: done >= 1 },
    { id: "five", icon: Zap, label: t("fivedone"), unlocked: done >= 5 },
    { id: "streak", icon: Flame, label: t("streakWeek"), unlocked: streak.count >= 7 },
    { id: "pomo", icon: Award, label: "10× Pomodoro", unlocked: profile.pomodoroSessions >= 10 },
  ];

  return (
    <div className="px-5 pt-6 pb-32">
      <h1 className="text-2xl font-bold">{t("stats")}</h1>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-5 task-card p-5 text-center" style={{ background: "var(--gradient-primary)", color: "white" }}>
        <div className="text-xs uppercase tracking-wider opacity-80">{t("productivity")}</div>
        <div className="text-5xl font-bold mt-2">{productivity}%</div>
        <div className="text-sm opacity-80 mt-1">{done} / {total}</div>
      </motion.div>

      <div className="mt-5 task-card p-5">
        <h3 className="font-bold mb-3">{t("last7Days")}</h3>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last7}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} fontSize={11} />
              <Tooltip cursor={{ fill: "transparent" }} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {last7.map((_, i) => <Cell key={i} fill={i === 6 ? "oklch(0.6 0.2 285)" : "oklch(0.85 0.05 285)"} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {byCategory.length > 0 && (
        <div className="mt-5 task-card p-5">
          <h3 className="font-bold mb-3">{t("category")}</h3>
          <div className="space-y-2">
            {byCategory.map(c => (
              <div key={c.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{c.name}</span><span className="text-muted-foreground">{c.value}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(c.value / done) * 100}%` }} className="h-full rounded-full" style={{ background: c.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5">
        <h3 className="font-bold mb-3">{t("achievements")}</h3>
        <div className="grid grid-cols-2 gap-3">
          {achievements.map(a => (
            <div key={a.id} className={`task-card p-4 text-center ${a.unlocked ? "" : "opacity-40"}`}>
              <a.icon className={`h-8 w-8 mx-auto mb-2 ${a.unlocked ? "text-primary" : "text-muted-foreground"}`} />
              <div className="text-xs font-semibold">{a.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
