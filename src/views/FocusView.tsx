import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play, Pause, RotateCcw, Coffee, Briefcase } from "lucide-react";
import { useStore } from "@/lib/store";

type Mode = "work" | "shortBreak" | "longBreak";
const DURATIONS: Record<Mode, number> = { work: 25 * 60, shortBreak: 5 * 60, longBreak: 15 * 60 };

export function FocusView() {
  const { t, profile, setProfile } = useStore();
  const [mode, setMode] = useState<Mode>("work");
  const [seconds, setSeconds] = useState(DURATIONS.work);
  const [running, setRunning] = useState(false);
  const ref = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (running) {
      ref.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            setRunning(false);
            if (mode === "work") setProfile({ ...profile, pomodoroSessions: profile.pomodoroSessions + 1 });
            try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=").play(); } catch {}
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [running, mode, profile, setProfile]);

  const reset = (m: Mode = mode) => { setMode(m); setSeconds(DURATIONS[m]); setRunning(false); };

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const progress = 1 - seconds / DURATIONS[mode];

  return (
    <div className="px-5 pt-6 pb-32">
      <h1 className="text-2xl font-bold">{t("pomodoro")}</h1>
      <p className="text-sm text-muted-foreground mt-1">{profile.pomodoroSessions} {t("sessions")}</p>

      <div className="segmented flex mt-6">
        {(["work", "shortBreak", "longBreak"] as Mode[]).map(m => (
          <button key={m} onClick={() => reset(m)}
            className={`flex-1 py-2 text-xs font-semibold rounded-full ${mode === m ? "bg-card shadow-sm" : "text-muted-foreground"}`}>
            {t(m)}
          </button>
        ))}
      </div>

      <div className="mt-12 flex justify-center">
        <div className="relative h-72 w-72">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" fill="none" stroke="var(--muted)" strokeWidth="3" />
            <motion.circle
              cx="50" cy="50" r="46" fill="none"
              stroke="url(#g)" strokeWidth="4" strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 46}
              animate={{ strokeDashoffset: 2 * Math.PI * 46 * (1 - progress) }}
              transition={{ duration: 0.4 }}
            />
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="oklch(0.6 0.2 285)" />
                <stop offset="1" stopColor="oklch(0.65 0.18 320)" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-6xl font-bold tabular-nums gradient-text">{mm}:{ss}</div>
            <div className="mt-2 text-sm text-muted-foreground flex items-center gap-1">
              {mode === "work" ? <Briefcase className="h-3 w-3" /> : <Coffee className="h-3 w-3" />}
              {t(mode)}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 flex items-center justify-center gap-4">
        <button onClick={() => reset()} className="h-14 w-14 rounded-full bg-muted flex items-center justify-center"><RotateCcw className="h-5 w-5" /></button>
        <button onClick={() => setRunning(r => !r)}
          className="h-20 w-20 rounded-full text-primary-foreground flex items-center justify-center shadow-xl active:scale-95 transition"
          style={{ background: "var(--gradient-primary)" }}>
          {running ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 ml-1" />}
        </button>
        <div className="h-14 w-14" />
      </div>
    </div>
  );
}
