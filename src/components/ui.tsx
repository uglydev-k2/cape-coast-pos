"use client";
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "momo" | "accent";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-brand-ink hover:bg-[#0b3e2f] disabled:bg-[#7f9a8f]",
  secondary: "bg-card text-ink border-2 border-ink/80 hover:bg-paper disabled:text-muted disabled:border-line",
  danger: "bg-danger text-white hover:bg-[#931f18] disabled:bg-[#c98a86]",
  ghost: "bg-transparent text-ink hover:bg-ink/5 disabled:text-muted",
  momo: "bg-momo text-white hover:bg-[#583387] disabled:bg-[#a98fc8]",
  accent: "bg-accent text-ink hover:bg-[#e69712] disabled:bg-[#f3d39a]",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "min-h-10 px-3 text-sm", md: "min-h-12 px-4 text-base", lg: "min-h-14 px-5 text-lg" };
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed ${sizes[size]} ${variants[variant]} ${className}`}
    />
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: ReactNode; error?: string | null; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children(id)}
      {hint && !error && <p className="text-sm text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "min-h-12 w-full rounded-xl border-2 border-line bg-card px-3 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none";

export function Notice({ tone = "info", children, className = "" }: { tone?: "info" | "warn" | "danger" | "ok"; children: ReactNode; className?: string }) {
  const tones = {
    info: "bg-brand-soft text-brand border-brand/30",
    warn: "bg-warn-soft text-warn border-warn/30",
    danger: "bg-danger-soft text-danger border-danger/30",
    ok: "bg-ok-soft text-ok border-ok/30",
  };
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={`rounded-xl border px-3 py-2 text-sm font-medium ${tones[tone]} ${className}`}>
      {children}
    </div>
  );
}

/** Modal sheet: full screen on phones, centred dialog on wide screens. Escape and backdrop close it. */
export function Sheet({ title, onClose, children, footer, wide = false }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>("[data-autofocus], input, select, textarea, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 md:items-center" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`flex max-h-[100dvh] w-full flex-col bg-paper shadow-2xl md:max-h-[90dvh] md:rounded-2xl ${wide ? "md:max-w-3xl" : "md:max-w-lg"} rounded-t-2xl`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <h2 id={titleId} className="text-lg font-bold">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full text-2xl hover:bg-ink/5">
            ×
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>
        {footer && <div className="safe-bottom border-t border-line bg-card px-4 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Stepper({ value, onChange, min = 0, label }: { value: number; onChange: (n: number) => void; min?: number; label: string }) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-ink/70 bg-card text-2xl font-bold leading-none"
      >
        −
      </button>
      <input
        aria-label={label}
        inputMode="numeric"
        className="tabular h-11 w-14 rounded-lg border-2 border-line bg-card text-center text-lg font-bold"
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/\D/g, "") || "0", 10);
          onChange(Math.max(min, Math.min(n, 99999)));
        }}
      />
      <button
        type="button"
        aria-label={`Increase ${label}`}
        onClick={() => onChange(value + 1)}
        className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-ink/70 bg-card text-2xl font-bold leading-none"
      >
        +
      </button>
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-xl border-2 border-line bg-card p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-10 flex-1 rounded-lg px-3 text-sm font-semibold ${value === o.value ? "bg-brand text-brand-ink" : "text-ink hover:bg-ink/5"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-card p-4 ${className}`}>{children}</div>;
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "warn" | "danger" | "ok" | "momo" | "brand"; children: ReactNode }) {
  const tones = {
    neutral: "bg-ink/10 text-ink",
    warn: "bg-warn-soft text-warn",
    danger: "bg-danger-soft text-danger",
    ok: "bg-ok-soft text-ok",
    momo: "bg-momo-soft text-momo",
    brand: "bg-brand-soft text-brand",
  };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${tones[tone]}`}>{children}</span>;
}
