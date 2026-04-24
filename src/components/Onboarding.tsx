import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/lib/store";
import { translations, type Lang } from "@/lib/i18n";
import { Check, Globe, Sparkles } from "lucide-react";

const LANGS: { code: Lang; label: string; flag: string }[] = [
  { code: "pt", label: "Português", flag: "🇦🇴" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
];

export function Onboarding() {
  const { profile, setProfile } = useStore();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [lang, setLang] = useState<Lang>("pt");
  const [name, setName] = useState("");
  const tr = translations[lang];

  const finish = () => {
    setProfile({ ...profile, name: name.trim() || "Amigo", lang, onboarded: true });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" style={{ background: "var(--background)" }}>
      <motion.div
        className="absolute -top-32 -right-32 h-96 w-96 rounded-full opacity-40"
        style={{ background: "var(--gradient-primary)", filter: "blur(60px)" }}
        animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 12, repeat: Infinity }}
      />
      <motion.div
        className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full opacity-30"
        style={{ background: "var(--gradient-warm)", filter: "blur(60px)" }}
        animate={{ x: [0, -30, 0], y: [0, -20, 0] }}
        transition={{ duration: 14, repeat: Infinity }}
      />

      <div className="relative z-10 flex min-h-screen min-h-dvh flex-col items-center justify-between px-6 py-10">
        <div className="flex items-center gap-2">
          {[0, 1, 2].map(i => (
            <div key={i} className={`h-1.5 rounded-full transition-all ${i === step ? "w-8 bg-primary" : "w-4 bg-muted"}`} />
          ))}
        </div>

        <div className="w-full max-w-sm flex-1 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="0" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} className="text-center">
                <motion.div
                  animate={{ scale: [1, 1.08, 1], rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="mx-auto mb-8 flex h-28 w-28 items-center justify-center rounded-3xl shadow-lg"
                  style={{ background: "var(--gradient-primary)" }}
                >
                  <Check className="h-14 w-14 text-white" strokeWidth={3} />
                </motion.div>
                <h1 className="text-4xl font-bold gradient-text mb-3">CanasSoft Task</h1>
                <p className="text-muted-foreground text-base">{tr.tagline}</p>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="w-full">
                <div className="mb-6 flex items-center gap-2 text-primary">
                  <Globe className="h-5 w-5" />
                  <span className="text-sm font-semibold uppercase tracking-wider">{tr.chooseLanguage}</span>
                </div>
                <div className="space-y-3">
                  {LANGS.map(l => (
                    <button
                      key={l.code}
                      onClick={() => setLang(l.code)}
                      className={`w-full flex items-center gap-4 rounded-2xl p-4 transition-all ${
                        lang === l.code ? "bg-primary text-primary-foreground shadow-lg scale-[1.02]" : "bg-card border border-border"
                      }`}
                    >
                      <span className="text-3xl">{l.flag}</span>
                      <span className="font-semibold flex-1 text-left">{l.label}</span>
                      {lang === l.code && <Check className="h-5 w-5" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="w-full">
                <div className="mb-6 flex items-center gap-2 text-primary">
                  <Sparkles className="h-5 w-5" />
                  <span className="text-sm font-semibold uppercase tracking-wider">{tr.yourName}</span>
                </div>
                <input
                  autoFocus
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={tr.namePlaceholder}
                  className="w-full rounded-2xl bg-card border border-border px-5 py-4 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={() => step < 2 ? setStep((step + 1) as 0 | 1 | 2) : finish()}
          disabled={step === 2 && !name.trim()}
          className="mb-10 w-full max-w-sm rounded-2xl py-4 font-semibold text-primary-foreground shadow-lg transition-all active:scale-[0.98] disabled:opacity-40"
          style={{ background: "var(--gradient-primary)" }}
        >
          {step === 2 ? tr.getStarted : tr.continue}
        </button>
      </div>
    </div>
  );
}
