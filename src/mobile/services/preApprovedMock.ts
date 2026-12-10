export interface PreApprovedEntry {
  id: string;
  name: string;
  department: string;
  employee: string;
  timeSlot: string;
}

/**
 * Placeholder data for the Home screen's "Pre-Approved Today" preview.
 * No backend for pre-approved visits exists yet — this mirrors the approved
 * spec's own PRE_APPROVED_SEED demo list. Swap for a real data source when
 * pre-approval scheduling is built.
 */
export const PRE_APPROVED_TODAY: PreApprovedEntry[] = [
  { id: "pa1", name: "Mohammed Al Mazrouei", department: "Finance", employee: "Sarah Ahmed", timeSlot: "09:00" },
  { id: "pa2", name: "Fatima Al Zaabi", department: "HR", employee: "Ali Hassan", timeSlot: "10:30" },
  { id: "pa3", name: "John Smith", department: "Operations", employee: "Omar Rashid", timeSlot: "14:00" },
  { id: "pa4", name: "Priya Menon", department: "IT", employee: "John Mathew", timeSlot: "11:00" },
];
