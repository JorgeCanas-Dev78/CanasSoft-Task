import { Home, ListChecks, StickyNote, Timer, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";
import { useStore } from "@/lib/store";

export type ViewName = "home" | "tasks" | "notes" | "focus" | "stats" | "settings";

export function BottomNav({ value, onChange }: { value: ViewName; onChange: (v: ViewName) => void }) {
  const { t } = useStore();
  const items: { id: ViewName; icon: typeof Home; label: string }[] = [
    { id: "home", icon: Home, label: t("home") },
    { id: "tasks", icon: ListChecks, label: t("tasks") },
    { id: "focus", icon: Timer, label: t("focus") },
    { id: "notes", icon: StickyNote, label: t("notes") },
    { id: "stats", icon: BarChart3, label: t("stats") },
  ];

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none px-4 md:hidden"
      style={{ paddingBottom: "max(0.9rem, env(safe-area-inset-bottom))" }}
    >
      <nav
        className="pointer-events-auto flex items-center gap-1 px-1.5 py-1.5 rounded-full glass"
        style={{
          boxShadow: "0 12px 40px -12px oklch(0 0 0 / 0.25), 0 2px 8px -2px oklch(0 0 0 / 0.08)",
          border: "1px solid color-mix(in oklab, var(--border) 80%, transparent)",
        }}
      >
        {items.map(it => {
          const active = value === it.id;
          return (
            <button
              key={it.id}
              onClick={() => onChange(it.id)}
              aria-label={it.label}
              className="relative flex items-center justify-center h-11 rounded-full transition-all "
              style={{ width: active ? "auto" : "44px", paddingLeft: active ? 16 : 0, paddingRight: active ? 16 : 0 }}
            >
              {active && (
                <motion.div
                  layoutId="navActiveBg"
                  className="absolute inset-0 rounded-full"
                  style={{ background: "var(--primary)" }}
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <it.icon
                className={`relative h-[18px] w-[18px] transition-colors ${active ? "text-primary-foreground" : "text-muted-foreground"}`}
                strokeWidth={active ? 2.4 : 2}
              />
              {active && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  transition={{ duration: 0.2 }}
                  className="relative ml-2 text-[13px] font-semibold whitespace-nowrap text-primary-foreground"
                >
                  {it.label}
                </motion.span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
