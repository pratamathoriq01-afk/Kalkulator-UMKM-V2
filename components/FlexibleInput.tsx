'use client';

import { useState } from 'react';

interface FlexibleInputProps {
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  className?: string;
  allowDecimal?: boolean;
  min?: number;
  max?: number;
}

function formatIDRValue(val: number | undefined | null): string {
  if (val === undefined || val === null) return '';
  const num = typeof val === 'number' ? val : parseFloat(String(val).replace(/\./g, '').replace(/,/g, '.'));
  if (isNaN(num) || num === 0) return '';
  if (Number.isInteger(num)) {
    return new Intl.NumberFormat('id-ID').format(num);
  }
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(num);
}

export default function FlexibleInput({
  value,
  onChange,
  className = '',
  prefix,
  suffix,
  placeholder,
  allowDecimal = false,
  min,
  max,
}: FlexibleInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [draftVal, setDraftVal] = useState('');

  const displayVal = isFocused ? draftVal : formatIDRValue(value);

  const handleFocus = () => {
    setDraftVal(formatIDRValue(value));
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (!draftVal) {
      onChange(min ?? 0);
      return;
    }
    const cleanDigits = allowDecimal
      ? draftVal.replace(/[^0-9,.]/g, '').replace(/,/g, '.')
      : draftVal.replace(/\D/g, '');
    let parsed = parseFloat(cleanDigits) || 0;
    if (min !== undefined) parsed = Math.max(min, parsed);
    if (max !== undefined) parsed = Math.min(max, parsed);
    onChange(parsed);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputStr = e.target.value;

    if (!inputStr) {
      setDraftVal('');
      onChange(0);
      return;
    }

    if (allowDecimal && (inputStr.includes(',') || inputStr.includes('.'))) {
      const cleanDecimal = inputStr.replace(/[^0-9,.]/g, '').replace(/\./g, ',');
      setDraftVal(cleanDecimal);
      const parsed = parseFloat(cleanDecimal.replace(/,/g, '.')) || 0;
      onChange(parsed);
    } else {
      const digitsOnly = inputStr.replace(/\D/g, '');
      if (!digitsOnly) {
        setDraftVal('');
        onChange(0);
        return;
      }
      const numVal = parseInt(digitsOnly, 10);
      const formatted = new Intl.NumberFormat('id-ID').format(numVal);
      setDraftVal(formatted);
      onChange(numVal);
    }
  };

  return (
    <div className="relative w-full">
      {prefix && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400 pointer-events-none z-10 select-none">
          {prefix}
        </span>
      )}
      <input
        type="text"
        inputMode={allowDecimal ? 'decimal' : 'numeric'}
        value={displayVal}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder || '0'}
        className={`w-full bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 py-2.5 font-mono transition-all ${
          prefix ? 'pl-8' : 'pl-3'
        } ${suffix ? 'pr-8' : 'pr-3'} ${className}`}
      />
      {suffix && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400 pointer-events-none select-none">
          {suffix}
        </span>
      )}
    </div>
  );
}
