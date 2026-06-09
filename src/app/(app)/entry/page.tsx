"use client";

import { useStore } from "@/store/useStore";
import { normPhone } from "@/lib/format";
import { SEC_FLAGS } from "@/lib/constants";
import { MobileBlock } from "@/components/entry/MobileBlock";
import { IdentityBlock } from "@/components/entry/IdentityBlock";
import { DetailsBlock, IssueCTA } from "@/components/entry/DetailsBlock";
import { VisitorSummaryCard } from "@/components/VisitorSummaryCard";

export default function EntryPage() {
  const d = useStore((s) => s.entryData);
  const entryFlow = useStore((s) => s.entryFlow);
  const visitors = useStore((s) => s.visitors);

  const phone = d.phone || "";
  const flag = SEC_FLAGS[normPhone(phone)] || SEC_FLAGS[phone];
  const blocked = flag === "blacklist";
  const alreadyIn = visitors
    .filter((v) => v.status === "Inside")
    .find((v) => normPhone(v.phone) === normPhone(phone) && phone.length >= 9);

  const identityComplete =
    d.idType === "passport"
      ? d.passportFrontScanned || d.passportVisaScanned
      : d.eidFrontScanned && d.eidBackScanned;

  const showIdentity =
    (entryFlow === "new" || entryFlow === "update") &&
    phone.length >= 9 &&
    !blocked &&
    !alreadyIn;
  const showDetails =
    entryFlow === "quick" ||
    ((entryFlow === "new" || entryFlow === "update") && identityComplete);

  return (
    <section className="screen active" id="scr-entry">
      <div className="page-head">
        <h2>New Entry</h2>
        <p>Quick gate pass · scan, verify, issue</p>
      </div>
      <div className="entry-layout">
        <div className="flow">
          <MobileBlock phone={phone} blocked={blocked} alreadyIn={alreadyIn} />
          {showIdentity && (
            <div id="identityBlock">
              <IdentityBlock d={d} />
            </div>
          )}
          {showDetails && (
            <div id="detailsBlock">
              <DetailsBlock d={d} flow={entryFlow} />
            </div>
          )}
          {showDetails && (
            <div id="issueBlock" className="entry-cta">
              <IssueCTA d={d} />
            </div>
          )}
        </div>
        <aside className="entry-side">
          <VisitorSummaryCard d={d} />
        </aside>
      </div>
    </section>
  );
}
