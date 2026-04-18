import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Check } from "lucide-react";

export function SplashGreeting() {
  const { t, profile } = useStore();
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 2400);
    return () => clearTimeout(timer);
  }, []);

  const hour = new Date().getHours();
  const greet = hour < 12 ? t("morning") : hour < 19 ? t("afternoon") : t("evening");

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center"
          style={{ background: "var(--background)" }}
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", duration: 0.8 }}
            className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl shadow-xl"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Check className="h-12 w-12 text-white" strokeWidth={3} />
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-2xl font-bold gradient-text"
          >
            {greet}, {profile.name}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-2 text-sm text-muted-foreground"
          >
            CanasSoft Task
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
