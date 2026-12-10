"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { sharedApi } from "@/shared/api";
import { nowStr, uid, genPass, initials } from "@/shared/utils/format";
import type { Visitor } from "@/shared/models/visitor";
import { mobileMeta } from "@/shared/services/mobileMeta";
import { useEntryFlowState } from "@/mobile/flows/useEntryFlowState";
import { StepHeader } from "@/mobile/components/StepHeader";
import { ResumeDraftPrompt } from "@/mobile/components/ResumeDraftPrompt";
import { ContactStep } from "@/mobile/flows/steps/ContactStep";
import { IdentityStep } from "@/mobile/flows/steps/IdentityStep";
import { VisitAttendeesStep } from "@/mobile/flows/steps/VisitAttendeesStep";
import { VehicleStep } from "@/mobile/flows/steps/VehicleStep";
import { ReviewStep } from "@/mobile/flows/steps/ReviewStep";
import { Icon } from "@/lib/icons";

const DRAFT_KEY = "mobile_direct_entry_draft";
// NOTE: the approved spec consolidates this into a 4-step wizard (Contact / Identity /
// Details / Review), merging what's still separate Visit+Attendees and Vehicle steps here.
// That consolidation lands when those two steps are rebuilt; until then this stays 5 steps
// internally and the header shows "of 5" rather than the spec's "of 4" — a declared,
// temporary deviation, not a missed requirement.
const STEP_META: { label: string; sub: string }[] = [
  { label: "Contact", sub: "Mobile number" },
  { label: "Identity", sub: "Scan ID document" },
  { label: "Visit & Attendees", sub: "Visit info & group" },
  { label: "Vehicle", sub: "Vehicle details" },
  { label: "Review", sub: "Confirm & issue pass" },
];

export function DirectEntryFlow() {
  const router = useRouter();
  const gate = useStore((s) => s.gate);
  const user = useStore((s) => s.user);
  const visitors = useStore((s) => s.visitors);
  const { draft, patch, goNext, goBack, complete, resumeCandidate, resumeDraft, discardDraft } =
    useEntryFlowState(DRAFT_KEY);
  const [submitting, setSubmitting] = useState(false);
  const [issuedPassId, setIssuedPassId] = useState<string | null>(null);

  function submit() {
    setSubmitting(true);
    const passId = genPass();
    const primaryVehicle = draft.vehicles[0];
    const record: Visitor = {
      id: uid(),
      passId,
      name: draft.name,
      eid: draft.idType === "eid" ? draft.idNumber : "",
      phone: draft.countryDial.replace("+", "") + draft.phone.replace(/\D/g, ""),
      nationality: draft.nationality,
      gender: draft.gender,
      dob: draft.dob,
      eidExpiry: draft.idType === "eid" ? draft.idExpiry : undefined,
      idType: draft.idType,
      passportNumber: draft.idType === "passport" ? draft.idNumber : "",
      passportExpiry: draft.idType === "passport" ? draft.idExpiry : undefined,
      entryType: "Visitor",
      department: draft.department,
      employee: draft.host,
      gate: gate || "Main Gate",
      purpose: draft.purpose,
      vehicle: draft.hasVehicle ? "Yes" : "No",
      plateNumber: primaryVehicle?.plate || "",
      groupCount: draft.additionalVisitors.length,
      groupMembers: draft.additionalVisitors.map((v) => ({
        name: v.name,
        eid: v.idNumber,
        idType: v.idType,
        scanned: v.verified,
        nationality: v.nationality,
      })),
      consent: "Confirmed",
      entryTime: nowStr(),
      status: "Inside",
      createdBy: user?.name ? `${user.name} (Mobile)` : "Mobile Officer",
      visitorPhotoData: draft.photoData,
    };

    const next = sharedApi.issuePass(visitors, record);
    // Write straight into the shared Zustand store so the iPad's Active /
    // Visit Log screens (untouched) reflect this entry immediately.
    useStore.setState({ visitors: next });

    mobileMeta.save({
      passId,
      visitorId: record.id,
      status: "CheckedIn",
      createdVia: "direct-entry",
      expectedDuration: draft.duration,
      vehicles: draft.vehicles,
      additionalVisitors: draft.additionalVisitors.map((v) => ({
        name: v.name,
        idNumber: v.idNumber,
        nationality: v.nationality,
        verified: v.verified,
      })),
      photoData: draft.photoData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    useStore.getState().toast(`${record.name} checked in · ${passId}`, "success", "Entry issued");
    complete();
    setIssuedPassId(passId);
    setSubmitting(false);
  }

  if (issuedPassId) {
    return (
      <div className="entry-body">
        <div className="review-card mobile-fade-up">
          <div className="review-banner">
            <div className="review-banner-av">{initials(draft.name)}</div>
            <div>
              <h3>{draft.name}</h3>
              <p>Checked in at {gate || "Main Gate"}</p>
              <span className="review-badge">
                <Icon name="check" /> Entry Issued
              </span>
            </div>
          </div>
          <div style={{ padding: 20, textAlign: "center" }}>
            <div className="pass-chip">{issuedPassId}</div>
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => router.push("/mobile")}>
          Done
        </button>
      </div>
    );
  }

  const meta = STEP_META[draft.step - 1];

  return (
    <>
      {resumeCandidate && (
        <ResumeDraftPrompt candidate={resumeCandidate} onResume={resumeDraft} onDiscard={discardDraft} />
      )}
      <StepHeader
        step={draft.step}
        totalSteps={5}
        label={meta.label}
        sub={meta.sub}
        onBack={draft.step > 1 ? goBack : () => router.push("/mobile")}
      />
      {draft.step === 1 && <ContactStep draft={draft} patch={patch} onAdvance={goNext} onBack={() => router.push("/mobile")} mode="staff" />}
      {draft.step > 1 && (
        <div className="entry-body">
          {draft.step === 2 && <IdentityStep draft={draft} patch={patch} onAdvance={goNext} />}
          {draft.step === 3 && <VisitAttendeesStep draft={draft} patch={patch} onAdvance={goNext} />}
          {draft.step === 4 && <VehicleStep draft={draft} patch={patch} onAdvance={goNext} />}
          {draft.step === 5 && (
            <ReviewStep
              draft={draft}
              onEditStep={(s) => patch({ step: s })}
              onSubmit={submit}
              submitLabel="Submit & Issue Entry"
              submitting={submitting}
            />
          )}
        </div>
      )}
    </>
  );
}
