"use client";
import { useEffect, useState } from "react";
import { PosProvider, usePos } from "./PosProvider";
import { Button, Field, Notice, inputClass } from "./ui";
import { describeError, toPosError } from "@/lib/api";
import { supabaseConfigured } from "@/lib/supabase";
import { SellScreen } from "./SellScreen";
import { StockScreen } from "./StockScreen";
import { ReceiptsScreen } from "./ReceiptsScreen";
import { ShiftScreen } from "./ShiftScreen";
import { MoreScreen } from "./MoreScreen";
import { BasketProvider } from "./BasketProvider";

export type Tab = "sell" | "stock" | "receipts" | "shift" | "more";
const TAB_KEY = "ccpos.tab";

export default function PosApp() {
  if (!supabaseConfigured()) return <NotConfigured />;
  return (
    <PosProvider>
      <Root />
    </PosProvider>
  );
}

/** Shown when the app was built without the Supabase settings, instead of crashing the build. */
function NotConfigured() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <p className="text-sm font-bold uppercase tracking-widest text-brand">Cape Coast POS</p>
      <h1 className="text-2xl font-extrabold">This copy of the app is not connected to a database</h1>
      <Notice tone="warn">
        Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) for this deployment, then build it again.
      </Notice>
    </main>
  );
}

function Root() {
  const { phase, bootError } = usePos();
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);
  if (phase === "loading") {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6" aria-busy="true">
        <p className="text-lg font-semibold text-muted">Opening Cape Coast POS…</p>
      </main>
    );
  }
  if (phase === "signed_out") return <SignIn bootError={bootError} />;
  if (phase === "no_shop") return <CreateShop />;
  return (
    <BasketProvider>
      <Shell />
    </BasketProvider>
  );
}

function StatusLine() {
  const { online, counts, syncing, shop, practiceOffline, serverReachable } = usePos();
  const connected = online && serverReachable;
  let text: string;
  let tone: string;
  if (counts.conflicts > 0) {
    text = `${counts.conflicts} sale${counts.conflicts === 1 ? "" : "s"} need${counts.conflicts === 1 ? "s" : ""} attention · see Shift`;
    tone = "bg-danger text-white";
  } else if (!connected) {
    text = counts.pending
      ? `Saved on this phone · ${counts.pending} sale${counts.pending === 1 ? "" : "s"} waiting to sync`
      : practiceOffline
        ? "Offline practice · sales save on this phone"
        : online
          ? "No connection to the server · sales save on this phone"
          : "Offline · sales save on this phone";
    tone = "bg-accent text-ink";
  } else if (counts.pending) {
    text = syncing ? `Uploading ${counts.pending} sale${counts.pending === 1 ? "" : "s"}…` : `Online · ${counts.pending} sale${counts.pending === 1 ? "" : "s"} waiting to sync`;
    tone = "bg-accent-soft text-ink";
  } else {
    text = "Online · all sales synced";
    tone = "bg-brand-soft text-brand";
  }
  return (
    <div className={`flex items-center justify-between gap-2 px-4 py-1.5 text-sm font-semibold ${tone}`} role="status" aria-live="polite">
      <span>
        <span aria-hidden="true">{connected ? "● " : "○ "}</span>
        {text}
      </span>
      <span className="hidden truncate sm:inline">{shop?.name}</span>
    </div>
  );
}

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "sell", label: "Sell", icon: "🛒" },
  { id: "stock", label: "Stock", icon: "📦" },
  { id: "receipts", label: "Receipts", icon: "🧾" },
  { id: "shift", label: "Shift", icon: "💵" },
  { id: "more", label: "More", icon: "☰" },
];

function Shell() {
  const { shift, toasts, dismissToast, me, shop, counts } = usePos();
  const [tab, setTabState] = useState<Tab>(() => {
    try {
      const t = sessionStorage.getItem(TAB_KEY) as Tab | null;
      if (t && TABS.some((x) => x.id === t)) return t;
    } catch {
      /* ignore */
    }
    return "sell";
  });
  const setTab = (t: Tab) => {
    setTabState(t);
    try {
      sessionStorage.setItem(TAB_KEY, t);
    } catch {
      /* ignore */
    }
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      {/* Side rail on wide screens */}
      <nav aria-label="Main" className="no-print sticky top-0 hidden h-dvh w-24 shrink-0 flex-col gap-1 bg-brand p-2 text-brand-ink md:flex">
        <div className="mb-3 px-1 pt-2 text-center text-xs font-bold leading-tight">Cape Coast POS</div>
        {TABS.map((t) => (
          <NavButton key={t.id} t={t} active={tab === t.id} onClick={() => setTab(t.id)} badge={t.id === "shift" ? counts.conflicts : 0} rail />
        ))}
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 bg-paper">
          <div className="flex items-center justify-between gap-2 bg-brand px-4 py-2 text-brand-ink md:hidden">
            <span className="truncate font-bold">{shop?.name ?? "Cape Coast POS"}</span>
            <span className="shrink-0 text-sm opacity-90">
              {me?.display_name} · {shift ? "shift open" : "no shift"}
            </span>
          </div>
          <StatusLine />
        </header>

        <main className="flex-1 pb-24 md:pb-6">
          {tab === "sell" && <SellScreen goTo={setTab} />}
          {tab === "stock" && <StockScreen />}
          {tab === "receipts" && <ReceiptsScreen />}
          {tab === "shift" && <ShiftScreen />}
          {tab === "more" && <MoreScreen />}
        </main>

        {/* Bottom tabs on phones */}
        <nav aria-label="Main" className="no-print safe-bottom fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-card md:hidden">
          {TABS.map((t) => (
            <NavButton key={t.id} t={t} active={tab === t.id} onClick={() => setTab(t.id)} badge={t.id === "shift" ? counts.conflicts : 0} />
          ))}
        </nav>
      </div>

      <div className="no-print pointer-events-none fixed inset-x-0 top-20 z-40 flex flex-col items-center gap-2 px-4 md:top-auto md:bottom-6" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ${
              t.tone === "danger" ? "bg-danger text-white" : t.tone === "info" ? "bg-ink text-white" : "bg-ok text-white"
            }`}
          >
            <span>{t.message}</span>
            {t.undo ? (
              <button
                type="button"
                className="min-h-10 rounded-lg bg-white px-3 font-bold text-ink"
                onClick={() => {
                  t.undo!();
                  dismissToast(t.id);
                }}
              >
                Undo
              </button>
            ) : (
              <button type="button" aria-label="Dismiss" className="min-h-10 px-2" onClick={() => dismissToast(t.id)}>
                ×
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function NavButton({ t, active, onClick, badge, rail }: { t: (typeof TABS)[number]; active: boolean; onClick: () => void; badge: number; rail?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={
        rail
          ? `relative flex min-h-16 flex-col items-center justify-center rounded-xl text-sm font-semibold ${active ? "bg-white text-brand" : "text-brand-ink hover:bg-white/10"}`
          : `relative flex min-h-16 flex-col items-center justify-center text-xs font-semibold ${active ? "text-brand" : "text-muted"}`
      }
    >
      <span aria-hidden="true" className="text-xl">
        {t.icon}
      </span>
      <span className={!rail && active ? "underline decoration-2 underline-offset-4" : ""}>{t.label}</span>
      {badge > 0 && (
        <span className="absolute right-3 top-1 rounded-full bg-danger px-1.5 text-xs font-bold text-white" aria-label={`${badge} need attention`}>
          {badge}
        </span>
      )}
    </button>
  );
}

function SignIn({ bootError }: { bootError: string | null }) {
  const { signIn, signUp, networkOnline } = usePos();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-brand">Cape Coast POS</p>
        <h1 className="mt-1 text-3xl font-extrabold">{mode === "in" ? "Sign in to your shop" : "Create an owner account"}</h1>
        <p className="mt-2 text-muted">Sign in once with internet. After that, this phone can keep selling when the network drops.</p>
      </div>
      {bootError && <Notice tone="danger">{bootError}</Notice>}
      {!networkOnline && <Notice tone="warn">This phone is offline. The first sign-in needs internet.</Notice>}
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            if (mode === "in") await signIn(email.trim(), password);
            else await signUp(email.trim(), password);
          } catch (err) {
            const pe = toPosError(err);
            setError(
              pe.code === "BAD_LOGIN"
                ? "Email or password is not correct."
                : pe.code === "SIGNUP_FAILED"
                  ? String(pe.detail.message)
                : pe.code === "OTHER_SHOP_PENDING"
                  ? String(pe.detail.message)
                  : describeError(pe),
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field label="Email">{(id) => <input id={id} className={inputClass} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />}</Field>
        <Field label="Password" error={error}>
          {(id) => <input id={id} className={inputClass} type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} minLength={mode === "up" ? 8 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} required />}
        </Field>
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}
        </Button>
      </form>
      <p className="text-sm text-muted">
        {mode === "in" ? "Cashiers: ask the shop owner for your login. " : "Already have a login? "}
        <button type="button" className="min-h-11 font-bold text-brand underline" onClick={() => { setMode(mode === "in" ? "up" : "in"); setError(null); }}>
          {mode === "in" ? "Setting up a new shop? Create an owner account" : "Sign in instead"}
        </button>
      </p>
    </main>
  );
}

function CreateShop() {
  const { api, onShopCreated, signOut } = usePos();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("Cape Coast");
  const [owner, setOwner] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 p-6">
      <h1 className="text-2xl font-extrabold">Set up your shop</h1>
      <p className="text-muted">This account is not linked to a shop yet. Create one and you become its owner. If you are a cashier, ask your owner to add you instead.</p>
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            await api.createShop(name, location, owner);
            await onShopCreated();
          } catch (err) {
            setError(describeError(toPosError(err)));
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field label="Shop name">{(id) => <input id={id} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />}</Field>
        <Field label="Location">{(id) => <input id={id} className={inputClass} value={location} onChange={(e) => setLocation(e.target.value)} />}</Field>
        <Field label="Your name (shown on receipts)" error={error}>
          {(id) => <input id={id} className={inputClass} value={owner} onChange={(e) => setOwner(e.target.value)} required />}
        </Field>
        <Button type="submit" size="lg" disabled={busy}>
          Create shop
        </Button>
        <Button variant="ghost" onClick={() => void signOut()}>
          Sign out
        </Button>
      </form>
    </main>
  );
}
