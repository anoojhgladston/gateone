"use client";

import { useStore } from "@/store/useStore";
import { COUNTRIES } from "@/lib/constants";

export function CountryPicker() {
  const open = useStore((s) => s.countryPickerOpen);
  const close = useStore((s) => s.closeCountry);
  const pick = useStore((s) => s.pickCountry);
  if (!open) return null;

  return (
    <div id="ccRoot">
      <div className="cc-sheet-back" onClick={close} />
      <div className="cc-sheet">
        <h4>Select country code</h4>
        {COUNTRIES.map((c) => (
          <button key={c.name} className="cc-opt" onClick={() => pick(c)}>
            <span style={{ fontSize: 18 }}>{c.flag}</span>
            <span>{c.name}</span>
            <span className="cc-dial">{c.dial}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
