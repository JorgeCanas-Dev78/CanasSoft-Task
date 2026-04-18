import { useRef } from "react";
import { useStore } from "@/lib/store";
import { Moon, Sun, Globe, Download, Upload, Bell, User, Info, Palette, Image as ImageIcon, Camera, X } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { ACCENTS, WALLPAPER_PRESETS, type AccentKey } from "@/lib/types";

const ACCENT_KEYS: AccentKey[] = ["violet", "indigo", "emerald", "rose", "amber", "sky"];

export function SettingsView() {
  const { profile, setProfile, theme, toggleTheme, setLang, t, exportData, importData } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const avatarRef = useRef<HTMLInputElement>(null);
  const wallpaperRef = useRef<HTMLInputElement>(null);

  const onImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try { importData(String(ev.target?.result)); alert("✓"); } catch { alert("Erro"); }
    };
    reader.readAsText(f);
  };

  const readAsDataUrl = (file: File): Promise<string> => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(file);
  });

  const onAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const dataUrl = await readAsDataUrl(f);
    setProfile({ ...profile, avatar: dataUrl });
  };

  const onWallpaperImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const dataUrl = await readAsDataUrl(f);
    setProfile({ ...profile, wallpaper: dataUrl, wallpaperKind: "image" });
  };

  const requestNotif = async () => {
    if (!("Notification" in window)) return;
    const r = await Notification.requestPermission();
    setProfile({ ...profile, notifications: r === "granted" });
  };

  return (
    <div className="px-5 pt-6 pb-32 md:pb-10 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold">{t("settings")}</h1>

      {/* Profile + Avatar */}
      <section className="mt-5 task-card p-4">
        <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-3 flex items-center gap-2">
          <User className="h-3.5 w-3.5" />{t("profile")}
        </h3>
        <div className="flex items-center gap-4">
          <div className="relative">
            {profile.avatar ? (
              <img src={profile.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <div className="h-16 w-16 rounded-full flex items-center justify-center text-white text-xl font-bold" style={{ background: "var(--gradient-primary)" }}>
                {profile.name.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            <button
              onClick={() => avatarRef.current?.click()}
              className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full flex items-center justify-center bg-primary text-primary-foreground shadow-md"
              aria-label="Mudar foto"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            {profile.avatar && (
              <button
                onClick={() => setProfile({ ...profile, avatar: undefined })}
                className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow"
                aria-label="Remover"
              >
                <X className="h-3 w-3" />
              </button>
            )}
            <input ref={avatarRef} type="file" accept="image/*" onChange={onAvatar} className="hidden" />
          </div>
          <input
            value={profile.name}
            onChange={e => setProfile({ ...profile, name: e.target.value })}
            className="flex-1 bg-muted/50 rounded-xl px-4 py-3 font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </section>

      {/* Accent color */}
      <section className="mt-4 task-card p-4">
        <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-3 flex items-center gap-2">
          <Palette className="h-3.5 w-3.5" />Cor de destaque
        </h3>
        <div className="flex flex-wrap gap-3">
          {ACCENT_KEYS.map(k => {
            const isActive = (profile.accent ?? "violet") === k;
            return (
              <button
                key={k}
                onClick={() => setProfile({ ...profile, accent: k })}
                className={`h-11 w-11 rounded-full transition-transform ${isActive ? "scale-110 ring-2 ring-offset-2 ring-offset-background" : ""}`}
                style={{ background: ACCENTS[k].gradient, boxShadow: isActive ? `0 0 0 2px ${ACCENTS[k].primary}` : undefined }}
                aria-label={k}
              />
            );
          })}
        </div>
      </section>

      {/* Wallpaper */}
      <section className="mt-4 task-card p-4">
        <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-3 flex items-center gap-2">
          <ImageIcon className="h-3.5 w-3.5" />Fundo
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {WALLPAPER_PRESETS.map(w => {
            const isActive =
              (w.id === "default" && (!profile.wallpaperKind || profile.wallpaperKind === "none")) ||
              (profile.wallpaperKind === "color" && profile.wallpaper === w.value);
            return (
              <button
                key={w.id}
                onClick={() =>
                  w.id === "default"
                    ? setProfile({ ...profile, wallpaperKind: "none", wallpaper: "" })
                    : setProfile({ ...profile, wallpaperKind: "color", wallpaper: w.value })
                }
                className={`aspect-square rounded-xl border-2 ${isActive ? "border-primary" : "border-transparent"}`}
                style={{ background: w.value || "var(--muted)" }}
                aria-label={w.label}
              />
            );
          })}
          <button
            onClick={() => wallpaperRef.current?.click()}
            className={`aspect-square rounded-xl border-2 flex flex-col items-center justify-center gap-1 ${profile.wallpaperKind === "image" ? "border-primary" : "border-dashed border-border"}`}
            style={profile.wallpaperKind === "image" && profile.wallpaper ? { backgroundImage: `url(${profile.wallpaper})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
          >
            {!(profile.wallpaperKind === "image" && profile.wallpaper) && (
              <>
                <Upload className="h-4 w-4 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground font-semibold">Galeria</span>
              </>
            )}
          </button>
          <input ref={wallpaperRef} type="file" accept="image/*" onChange={onWallpaperImage} className="hidden" />
        </div>
      </section>

      {/* Language */}
      <section className="mt-4 task-card p-4">
        <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-3 flex items-center gap-2">
          <Globe className="h-3.5 w-3.5" />{t("language")}
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {(["pt", "en", "fr"] as Lang[]).map(l => (
            <button key={l} onClick={() => setLang(l)}
              className={`py-3 rounded-xl font-semibold text-sm ${profile.lang === l ? "bg-primary text-primary-foreground" : "bg-muted/50"}`}>
              {l === "pt" ? "🇦🇴 PT" : l === "en" ? "🇬🇧 EN" : "🇫🇷 FR"}
            </button>
          ))}
        </div>
      </section>

      {/* Theme */}
      <section className="mt-4 task-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          <span className="font-semibold">{t("theme")}</span>
        </div>
        <button onClick={toggleTheme} className={`relative h-7 w-12 rounded-full transition ${theme === "dark" ? "bg-primary" : "bg-muted"}`}>
          <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${theme === "dark" ? "left-[22px]" : "left-0.5"}`} />
        </button>
      </section>

      {/* Notif */}
      <section className="mt-4 task-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="h-5 w-5" />
          <span className="font-semibold">{t("notifications")}</span>
        </div>
        <button onClick={requestNotif} className={`px-3 py-1.5 rounded-full text-xs font-semibold ${profile.notifications ? "bg-success text-white" : "bg-muted"}`}>
          {profile.notifications ? "✓" : t("enableNotifications")}
        </button>
      </section>

      {/* Backup */}
      <section className="mt-4 grid grid-cols-2 gap-3">
        <button onClick={exportData} className="task-card p-4 flex flex-col items-center gap-2">
          <Download className="h-5 w-5 text-primary" />
          <span className="text-xs font-semibold">{t("export")}</span>
        </button>
        <button onClick={() => fileRef.current?.click()} className="task-card p-4 flex flex-col items-center gap-2">
          <Upload className="h-5 w-5 text-primary" />
          <span className="text-xs font-semibold">{t("import")}</span>
        </button>
        <input ref={fileRef} type="file" accept="application/json" onChange={onImport} className="hidden" />
      </section>

      <section className="mt-6 text-center text-xs text-muted-foreground flex items-center justify-center gap-1">
        <Info className="h-3 w-3" /> {t("aboutText")}
      </section>
    </div>
  );
}
