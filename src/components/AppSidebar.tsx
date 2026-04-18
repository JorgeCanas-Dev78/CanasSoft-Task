import { Home, ListChecks, StickyNote, Timer, BarChart3, Settings, Check } from "lucide-react";
import { motion } from "framer-motion";
import { useStore } from "@/lib/store";
import type { ViewName } from "./BottomNav";

export function AppSidebar({ value, onChange }: { value: ViewName; onChange: (v: ViewName) => void }) {
  const { t, profile } = useStore();
  const items: { id: ViewName; icon: typeof Home; label: string }[] = [
    { id: "home", icon: Home, label: t("home") },
    { id: "tasks", icon: ListChecks, label: t("tasks") },
    { id: "focus", icon: Timer, label: t("focus") },
    { id: "notes", icon: StickyNote, label: t("notes") },
    { id: "stats", icon: BarChart3, label: t("stats") },
    { id: "settings", icon: Settings, label: t("settings") },
  ];

  return (
    <aside
      className="hidden md:flex fixed inset-y-0 left-0 z-30 w-[260px] flex-col p-5 glass border-r"
      style={{ borderColor: "color-mix(in oklab, var(--border) 70%, transparent)" }}
    >
      <div className="flex items-center gap-3 mb-8 px-2">
        <div
          className="h-10 w-10 rounded-xl flex items-center justify-center shadow-lg"
          style={{ background: "var(--gradient-primary)" }}
        >
          <Check className="h-5 w-5 text-white" strokeWidth={3} />
        </div>
        <div>
          <div className="font-bold text-sm leading-tight">CanasSoft</div>
          <div className="text-[11px] text-muted-foreground leading-tight">Task</div>
        </div>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {items.map(it => {
          const active = value === it.id;
          return (
            <button
              key={it.id}
              onClick={() => onChange(it.id)}
              className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors"
            >
              {active && (
                <motion.div
                  layoutId="sideActive"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: "var(--primary-soft)" }}
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <it.icon className={`relative h-[18px] w-[18px] ${active ? "text-primary" : "text-muted-foreground"}`} />
              <span className={`relative ${active ? "text-primary" : "text-foreground/80"}`}>{it.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-4 task-card p-3 flex items-center gap-3">
        {profile.avatar ? (
          <img src={profile.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
        ) : (
          <div className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: "var(--gradient-primary)" }}>
            {profile.name.charAt(0).toUpperCase() || "U"}
          </div>
        )}
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">{profile.name || "—"}</div>
          <div className="text-[11px] text-muted-foreground">{t("profile")}</div>
        </div>
      </div>
    </aside>
  );
}
