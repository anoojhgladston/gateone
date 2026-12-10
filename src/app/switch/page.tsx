import Link from "next/link";

/**
 * Application switcher. New, additive route — does not touch
 * src/app/page.tsx (the iPad app's own login/dashboard guard) or any other
 * existing route. Purely a preview/navigation hub between the two
 * experiences; it holds no state and changes nothing in either app.
 */
export default function SwitchPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center gap-8 px-6 py-16">
      <div className="text-center">
        <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E8A66]">GateOne</div>
        <h1 className="mt-2 text-2xl font-extrabold text-[#0F211B]">Choose an experience</h1>
        <p className="mt-1 text-sm text-[#5E726B]">
          Preview either application. Switching here does not affect either app&apos;s state or
          functionality.
        </p>
      </div>

      <div className="grid w-full gap-5 sm:grid-cols-2">
        <Link
          href="/dashboard"
          className="group flex flex-col justify-between rounded-[24px] border border-[#E3ECE7] bg-white p-7 shadow-[0_2px_10px_rgba(15,33,27,0.06)] transition hover:shadow-[0_12px_28px_rgba(15,33,27,0.10)]"
        >
          <div>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF7F1] text-2xl">
              🖥️
            </div>
            <div className="text-lg font-bold text-[#0F211B]">iPad Application</div>
            <p className="mt-1.5 text-sm text-[#5E726B]">
              The production gate-officer workflow — optimized for iPad landscape (1134×840).
            </p>
          </div>
          <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#0E8A66]">
            Launch iPad Application
            <span className="transition group-hover:translate-x-0.5">→</span>
          </div>
        </Link>

        <Link
          href="/mobile"
          className="group flex flex-col justify-between rounded-[24px] border border-[#E3ECE7] bg-white p-7 shadow-[0_2px_10px_rgba(15,33,27,0.06)] transition hover:shadow-[0_12px_28px_rgba(15,33,27,0.10)]"
        >
          <div>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF7F1] text-2xl">
              📱
            </div>
            <div className="text-lg font-bold text-[#0F211B]">Mobile Application</div>
            <p className="mt-1.5 text-sm text-[#5E726B]">
              Mobile-first adaptation for guards &amp; reception — pre-approved entry, direct
              entry, self check-in verification.
            </p>
          </div>
          <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#0E8A66]">
            Launch Mobile Application
            <span className="transition group-hover:translate-x-0.5">→</span>
          </div>
        </Link>
      </div>

      <Link href="/register" className="text-xs font-semibold text-[#5E726B] underline underline-offset-2">
        Preview the public Visitor Self-Registration page →
      </Link>
    </div>
  );
}
