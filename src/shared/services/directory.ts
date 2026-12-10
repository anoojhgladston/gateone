import { DEPARTMENTS, OFFICERS } from "@/shared/utils/constants";

/**
 * NEW: department -> host directory. Nothing in src/lib/constants.ts maps
 * officers to departments today, so this distributes the existing OFFICERS
 * roster across DEPARTMENTS (both re-exported, untouched, from src/lib) to
 * back the mobile app's "select department, then only see that
 * department's hosts" requirement.
 */
export interface Host {
  name: string;
  department: string;
}

const DISTRIBUTION: Record<string, number> = {
  Administration: 2,
  HR: 2,
  Finance: 3,
  Operations: 2,
  IT: 2,
  Maintenance: 2,
  Management: 1,
};

function buildDirectory(): Record<string, Host[]> {
  const dir: Record<string, Host[]> = {};
  let i = 0;
  for (const dept of DEPARTMENTS) {
    const count = DISTRIBUTION[dept] ?? Math.ceil(OFFICERS.length / DEPARTMENTS.length);
    dir[dept] = OFFICERS.slice(i, i + count).map((name) => ({ name, department: dept }));
    i += count;
  }
  // Fallback: if any officers weren't distributed (roster size changed), bucket them
  // into the last department so nobody silently disappears from the directory.
  if (i < OFFICERS.length) {
    const last = DEPARTMENTS[DEPARTMENTS.length - 1];
    dir[last] = [...(dir[last] || []), ...OFFICERS.slice(i).map((name) => ({ name, department: last }))];
  }
  return dir;
}

export const HOST_DIRECTORY: Record<string, Host[]> = buildDirectory();

export function getAllDepartments(): string[] {
  return DEPARTMENTS;
}

export function getHostsForDepartment(department: string): Host[] {
  if (!department) return [];
  return HOST_DIRECTORY[department] || [];
}

export function findHost(name: string): Host | undefined {
  for (const dept of Object.keys(HOST_DIRECTORY)) {
    const match = HOST_DIRECTORY[dept].find((h) => h.name === name);
    if (match) return match;
  }
  return undefined;
}
