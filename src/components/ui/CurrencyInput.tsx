"use client";

import { formatDigitsInput, toSafeIntegerIdr } from "@/lib/domain/money";

interface CurrencyInputProps {
  id?: string;
  name?: string;
  value: number;
  onChange: (nextValue: number) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  className?: string;
}

export function CurrencyInput({
  id,
  name,
  value,
  onChange,
  placeholder = "0",
  disabled = false,
  required = false,
  autoFocus = false,
  className = "",
}: CurrencyInputProps) {
  const display = value > 0 ? formatDigitsInput(value) : "";

  return (
    <div className="relative flex items-center">
      <span className="pointer-events-none absolute left-3.5 text-sm font-semibold text-slate-500">
        Rp
      </span>
      <input
        id={id}
        name={name}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        autoFocus={autoFocus}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        value={display}
        onChange={(e) => {
          const digitsOnly = e.target.value.replace(/[^\d]/g, "");
          if (!digitsOnly) {
            onChange(0);
            return;
          }
          const intVal = Math.min(
            1_000_000_000_000,
            Math.max(0, toSafeIntegerIdr(digitsOnly))
          );
          onChange(intVal);
        }}
        className={`money-nums w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-base font-semibold text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none focus:ring-2 focus:ring-brand-cyan/25 disabled:bg-slate-100 ${className}`}
      />
    </div>
  );
}
