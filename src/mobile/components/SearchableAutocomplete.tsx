"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Type-to-filter combobox, ported to the .host-search-wrap / .host-suggestions
 * pattern from the mobile prototype — deliberately not a native
 * <select>/dropdown, per the mobile app's "no traditional dropdown menus"
 * requirement.
 */
export function SearchableAutocomplete({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled,
  disabledHint,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  disabledHint?: string;
}) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => setQuery(value), [value]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const filtered = options.filter((o) => o.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="field">
      <label>{label}</label>
      <div ref={rootRef} className="host-search-wrap">
        <input
          className="field-input"
          disabled={disabled}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            if (!e.target.value) onChange("");
          }}
          onFocus={() => setOpen(true)}
          placeholder={disabled ? disabledHint || "Select above first" : placeholder}
        />
        {open && !disabled && filtered.length > 0 && (
          <div className="host-suggestions">
            {filtered.map((opt) => (
              <div
                key={opt}
                className="host-sug-item"
                onClick={() => {
                  onChange(opt);
                  setQuery(opt);
                  setOpen(false);
                }}
              >
                {opt}
              </div>
            ))}
          </div>
        )}
        {open && !disabled && query && filtered.length === 0 && (
          <div className="host-suggestions">
            <div className="host-sug-item" style={{ color: "var(--muted)", cursor: "default" }}>
              No matches
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
