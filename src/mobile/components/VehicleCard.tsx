"use client";

import { Icon } from "@/lib/icons";
import type { MobileVehicleDraft } from "@/mobile/flows/types";

export function VehicleCard({
  vehicle,
  onEdit,
  onDelete,
}: {
  vehicle: MobileVehicleDraft;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const summary = [vehicle.makeModel, vehicle.color].filter(Boolean).join(" · ");
  return (
    <div className="mobile-card flex items-center gap-3 rounded-2xl p-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--m-brand-soft)] text-[var(--m-brand)]">
        <Icon name="car" className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold text-[var(--m-ink)]">
          {vehicle.plate || "No plate captured"}
        </div>
        <div className="mt-0.5 truncate text-[11px] font-semibold text-[var(--m-ink-muted)]">
          {summary || vehicle.country || "Details pending"}
        </div>
      </div>
      <button
        type="button"
        onClick={onEdit}
        aria-label="Edit vehicle"
        className="mobile-tap-target flex items-center justify-center rounded-full border border-[var(--m-line)]"
      >
        <Icon name="edit" className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete vehicle"
        className="mobile-tap-target flex items-center justify-center rounded-full border border-[var(--m-line)] text-[var(--m-red)]"
      >
        <Icon name="close" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
