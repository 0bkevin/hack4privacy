const steps = [
  {
    title: "Create Social Impact Bond",
    detail: "Define milestones, coupon, and impact KPIs."
  },
  {
    title: "Protect Evidence Data",
    detail: "Encrypt CSV evidence with iExec DataProtector."
  },
  {
    title: "Grant TEE Access",
    detail: "Allow the Auditor to read once inside the enclave."
  }
];

export function NgoPanel() {
  return (
    <section className="card space-y-6">
      <div>
        <div className="badge">NGO Issuer Desk</div>
        <h2 className="section-title">Issue a bond in minutes</h2>
        <p className="text-sm text-ink/60">
          Upload your protected evidence, request a confidential audit, and let the protocol distribute funds when the
          target is met.
        </p>
      </div>
      <div className="space-y-4">
        {steps.map((step, index) => (
          <div key={step.title} className="flex gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-moss text-sm font-semibold text-white">
              {index + 1}
            </div>
            <div>
              <p className="font-medium text-ink">{step.title}</p>
              <p className="text-sm text-ink/60">{step.detail}</p>
            </div>
          </div>
        ))}
      </div>
      <button className="w-full rounded-2xl bg-moss px-6 py-3 text-sm font-semibold text-white">
        Launch project
      </button>
    </section>
  );
}
