import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { StoreProvider, useStore } from "@/lib/store";
import { Onboarding } from "@/components/Onboarding";
import { SplashGreeting } from "@/components/SplashGreeting";
import { BottomNav, type ViewName } from "@/components/BottomNav";
import { AppSidebar } from "@/components/AppSidebar";
import { HomeView } from "@/views/HomeView";
import { TasksView } from "@/views/TasksView";
import { NotesView } from "@/views/NotesView";
import { FocusView } from "@/views/FocusView";
import { StatsView } from "@/views/StatsView";
import { SettingsView } from "@/views/SettingsView";
import { Settings as SettingsIcon } from "lucide-react";

export const Route = createFileRoute("/")({
  component: () => (
    <StoreProvider>
      <App />
    </StoreProvider>
  ),
});

function App() {
  const { profile, t } = useStore();
  const [view, setView] = useState<ViewName>("home");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return <div className="app-shell" />;

  if (!profile.onboarded) return <Onboarding />;

  return (
    <div className="app-shell">
      <SplashGreeting />
      <AppSidebar value={view} onChange={setView} />

      {/* Mobile top bar with settings (sidebar hidden) */}
      <header className="md:hidden sticky top-0 z-20 flex items-center justify-end px-5 pt-3">
        <button
          onClick={() => setView("settings")}
          aria-label={t("settings")}
          className="h-10 w-10 rounded-full glass flex items-center justify-center"
        >
          <SettingsIcon className="h-4 w-4" />
        </button>
      </header>

      <main className="md:ml-[260px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {view === "home" && <HomeView onNavigate={(v) => setView(v as ViewName)} />}
            {view === "tasks" && <TasksView />}
            {view === "notes" && <NotesView />}
            {view === "focus" && <FocusView />}
            {view === "stats" && <StatsView />}
            {view === "settings" && <SettingsView />}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav value={view} onChange={setView} />
    </div>
  );
}
