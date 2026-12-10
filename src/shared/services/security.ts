import type { Visitor } from "@/shared/models/visitor";
import { SEC_FLAGS } from "@/shared/utils/constants";
import { normPhone, isOverstay } from "@/shared/utils/format";

export type SecurityFlag = "blacklist" | "watchlist" | null;

/** Blacklist/watchlist lookup — reuses the same SEC_FLAGS map the iPad app checks. */
export function getSecurityFlag(phone: string): SecurityFlag {
  return SEC_FLAGS[normPhone(phone)] || SEC_FLAGS[phone] || null;
}

/** "Previous visitor found" summary: visit count + most recent host, for a phone number. */
export function getPreviousVisitorSummary(
  phone: string,
  visitors: Visitor[]
): { visitor: Visitor; visitCount: number; lastHost: string } | null {
  const matches = visitors.filter((v) => normPhone(v.phone) === normPhone(phone));
  if (!matches.length) return null;
  const [mostRecent] = matches; // list is newest-first (issuePass prepends)
  return {
    visitor: mostRecent,
    visitCount: matches.length,
    lastHost: mostRecent.employee || "—",
  };
}

/** Aggregate enterprise security checks run before allowing/approving entry. */
export function runSecurityChecks(
  phone: string,
  visitors: Visitor[]
): {
  flag: SecurityFlag;
  previousViolation: boolean;
  overstayCount: number;
  alerts: string[];
} {
  const flag = getSecurityFlag(phone);
  const matches = visitors.filter((v) => normPhone(v.phone) === normPhone(phone));
  const overstayCount = matches.filter(isOverstay).length;
  const previousViolation = flag === "blacklist" || overstayCount > 0;
  const alerts: string[] = [];
  if (flag === "blacklist") alerts.push("Visitor is on the blacklist");
  if (flag === "watchlist") alerts.push("Visitor is on the watchlist — verify carefully");
  if (overstayCount > 0) alerts.push(`${overstayCount} prior overstay record(s)`);
  return { flag, previousViolation, overstayCount, alerts };
}
