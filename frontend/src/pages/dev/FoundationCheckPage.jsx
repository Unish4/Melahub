import { useState } from "react";
import toast from "react-hot-toast";
import { Activity, Monitor, Moon, Sun, UserRound, Users } from "lucide-react";
import { useThemeStore } from "@/store/themeStore.js";
import { useAuthStore } from "@/store/authStore.js";
import { healthService } from "@/services/healthService.js";
import { authService } from "@/services/authService.js";
import { cn } from "@/utils/cn.js";

const SWATCHES = [
  ["page", "bg-page"],
  ["surface", "bg-surface"],
  ["soft-strong", "bg-soft-strong"],
  ["line", "bg-line"],
  ["primary", "bg-primary"],
  ["accent", "bg-accent"],
  ["link", "bg-link"],
  ["warm", "bg-warm"],
  ["danger", "bg-danger"],
  ["positive", "bg-positive"],
];

const THEME_OPTIONS = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

const CHECKS = [
  {
    id: "health",
    label: "Ping API",
    Icon: Activity,
    run: async () => {
      const health = await healthService.check();
      return `API ${health.status}, database ${health.database}`;
    },
  },
  {
    id: "me",
    label: "Who am I?",
    Icon: UserRound,
    run: async () => {
      const user = await authService.getMe();
      return `Logged in as ${user.name}`;
    },
  },
  {
    id: "twice",
    label: "Two calls at once",
    Icon: Users,
    run: async () => {
      const [user] = await Promise.all([
        authService.getMe(),
        authService.getMe(),
      ]);
      return `Both calls succeeded for ${user.email}`;
    },
  },
];

export default function FoundationCheckPage() {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const [runningCheck, setRunningCheck] = useState(null);

  // Temporary dev page: calls services directly. Real pages go through store actions.
  const runCheck = async (check) => {
    setRunningCheck(check.id);
    try {
      toast.success(await check.run());
    } catch (error) {
      toast.error(error.message);
    } finally {
      setRunningCheck(null);
    }
  };

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-8">
      <header>
        <p className="text-xs font-bold tracking-[0.09em] text-muted uppercase">
          Phase 3A check
        </p>
        <h1 className="mt-2 text-3xl">
          Utsav<span className="text-primary">.</span> foundations
        </h1>
        <p className="mt-2 text-muted">
          Auth status: <strong className="text-ink">{status}</strong>
          {user && ` (${user.name})`}
        </p>
      </header>

      <section className="rounded-xl border border-line bg-surface p-5 shadow-card">
        <h2 className="text-lg">Theme</h2>
        <div className="mt-3 inline-flex gap-1 rounded-lg border border-line bg-soft p-1">
          {THEME_OPTIONS.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              aria-pressed={theme === value}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-md px-3 font-medium text-muted",
                theme === value && "bg-surface text-ink shadow-card",
              )}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-5 shadow-card">
        <h2 className="text-lg">Color tokens</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {SWATCHES.map(([name, className]) => (
            <div key={name}>
              <div
                className={cn("h-14 rounded-lg border border-line", className)}
              />
              <p className="mt-1 text-xs text-muted">{name}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-5 shadow-card">
        <h2 className="text-lg">API checks</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {CHECKS.map((check) => (
            <button
              key={check.id}
              type="button"
              onClick={() => runCheck(check)}
              disabled={runningCheck !== null}
              className="flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
            >
              <check.Icon size={16} aria-hidden="true" />
              {runningCheck === check.id ? "Working…" : check.label}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
