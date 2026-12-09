import { clsx } from "clsx";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

const fieldBaseClass =
  "w-full min-w-0 min-h-[44px] rounded-pill border border-border bg-bg-sunken px-3 py-2 text-base text-text md:text-sm outline-none transition-colors duration-150 placeholder:text-text-faint focus:border-accent disabled:cursor-not-allowed disabled:opacity-60";

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-text">
      {children}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input inputMode={props.type === "number" ? "decimal" : undefined} className={clsx(fieldBaseClass, className)} {...props} />;
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={clsx(fieldBaseClass, className)} {...props}>
      {children}
    </select>
  );
}

export function FieldError({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <p className="mt-1.5 text-sm text-status-critical-fg">{children}</p>;
}

export function FieldHint({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-sm text-text-faint">{children}</p>;
}
