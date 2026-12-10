"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { sharedApi } from "@/shared/api";
import { nowStr, uid, genPass } from "@/shared/utils/format";
import type { Visitor } from "@/shared/models/visitor";
import { mobileMeta } from "@/shared/services/mobileMeta";
import { useEntryFlowState } from "@/mobile/flows/useEntryFlowState";
import { StepHeader } from "@/mobile/components/StepHeader";
import { ResumeDraftPrompt } from "@/mobile/components/ResumeDraftPrompt";
import { PhotoPrompt } from "@/mobile/components/PhotoPrompt";
import { DigitalPass } from "@/mobile/components/DigitalPass";
import { ContactStep } from "@/mobile/flows/steps/ContactStep";
import { IdentityStep } from "@/mobile/flows/steps/IdentityStep";
import { VisitAttendeesStep } from "@/mobile/flows/steps/VisitAttendeesStep";
import { VehicleStep } from "@/mobile/flows/steps/VehicleStep";
import { ReviewStep } from "@/mobile/flows/steps/ReviewStep";

const DRAFT_KEY = "mobile_self_registration_draft";
const STEP_TITLES = ["Your Details", "Identity Verification", "Visit Details", "Vehicle", "Review"];

export function SelfRegistrationFlow() {
  const visitors = useStore((s) => s.visitors);
  const { draft, patch, goNext, goBack, complete, resumeCandidate, resumeDraft, discardDraft } =
    useEntryFlowState(DRAFT_KEY);
  const [showPhotoPrompt, setShowPhotoPrompt] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [issuedPassId, setIssuedPassId] = useState<string | null>(null);

  function afterIdentity() {
    if (!draft.photoPrompted) {
      setShowPhotoPrompt(true);
    } else {
      goNext();
    }
  }

  function finishPhotoPrompt(photoData?: string) {
    patch({ photoData: photoData ?? draft.photoData, photoPrompted: true });
    setShowPhotoPrompt(false);
    goNext();
  }

  function submit() {
    setSubmitting(true);
    const passId = genPass();
    const primaryVehicle = draft.vehicles[0];
    const today = new Date().toLocaleDateString("en-GB");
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
      gate: "Visitor Gate",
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
      // Not checked in yet — becomes "Inside" once security allows entry via
      // Pre-Approved Entry / Self Check-In Verification (see PreApprovedScan).
      status: "Exited",
      createdBy: "Self-Registration",
      visitorPhotoData: draft.photoData,
    };

    const next = sharedApi.issuePass(visitors, record);
    useStore.setState({ visitors: next });

    mobileMeta.save({
      passId,
      visitorId: record.id,
      status: "Pending",
      createdVia: "self-registration",
      expectedDuration: draft.duration,
      vehicles: draft.vehicles,
      additionalVisitors: draft.additionalVisitors.map((v) => ({
        name: v.name,
        idNumber: v.idNumber,
        nationality: v.nationality,
        verified: v.verified,
      })),
      photoData: draft.photoData,
      validFrom: today,
      validUntil: today,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    complete();
    setIssuedPassId(passId);
    setSubmitting(false);
  }

  if (issuedPassId) {
    return (
      <div className="entry-body">
        <div style={{ textAlign: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: "var(--ink)" }}>Registration complete</div>
          <p style={{ marginTop: 4, fontSize: 13, color: "var(--muted)", fontWeight: 500 }}>
            Show this pass to security when you arrive at the gate.
          </p>
        </div>
        <DigitalPass
          passId={issuedPassId}
          name={draft.name}
          company={draft.nationality}
          host={draft.host}
          department={draft.department}
          validity="Today"
          status="Pending"
        />
      </div>
    );
  }

  if (showPhotoPrompt) {
    return (
      <div className="entry-body">
        <PhotoPrompt onDone={finishPhotoPrompt} />
      </div>
    );
  }

  return (
    <>
      {resumeCandidate && (
        <ResumeDraftPrompt candidate={resumeCandidate} onResume={resumeDraft} onDiscard={discardDraft} />
      )}
      <div className="mhdr" style={{ position: "static", borderBottom: "none", paddingBottom: 0 }}>
        <div className="mhdr-title">
          <h2>GateOne Visitor Registration</h2>
          <p>Public self-registration — no login required</p>
        </div>
      </div>
      <StepHeader
        step={draft.step}
        totalSteps={5}
        label={STEP_TITLES[draft.step - 1]}
        sub=""
        onBack={draft.step > 1 ? goBack : () => window.history.back()}
      />
      <div className="entry-body">
        {draft.step === 1 && (
          <ContactStep draft={draft} patch={patch} onAdvance={goNext} onBack={() => window.history.back()} mode="public" />
        )}
        {draft.step === 2 && <IdentityStep draft={draft} patch={patch} onAdvance={afterIdentity} />}
        {draft.step === 3 && <VisitAttendeesStep draft={draft} patch={patch} onAdvance={goNext} />}
        {draft.step === 4 && <VehicleStep draft={draft} patch={patch} onAdvance={goNext} />}
        {draft.step === 5 && (
          <ReviewStep
            draft={draft}
            onEditStep={(s) => patch({ step: s })}
            onSubmit={submit}
            submitLabel="Submit & Generate Pass"
            submitting={submitting}
          />
        )}
      </div>
    </>
  );
}
