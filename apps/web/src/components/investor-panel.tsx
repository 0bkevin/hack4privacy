const features = [
  "Buy impact bonds with USDC on Arbitrum.",
  "Confidential eligibility checks for secondary trades.",
  "Receive encrypted impact reports via Web3Mail."
];

export function InvestorPanel() {
  return (
    <section className="card space-y-6">
      <div>
        <div className="badge">ESG Investor Desk</div>
        <h2 className="section-title">Fund outcomes with privacy guarantees</h2>
        <p className="text-sm text-ink/60">
          Rhizome keeps your ESG credentials private while ensuring every trade meets the social mandate.
        </p>
      </div>
      <ul className="space-y-3 text-sm text-ink/70">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <span className="mt-1 h-2 w-2 rounded-full bg-jade" />
            {feature}
          </li>
        ))}
      </ul>
      <div className="rounded-2xl border border-ink/10 bg-white/80 p-4">
        <p className="text-xs uppercase tracking-wide text-ink/60">Eligibility Status</p>
        <p className="mt-2 text-lg font-semibold text-ink">Verified until Jun 30</p>
        <p className="text-xs text-ink/50">TEE proof issued 12 hours ago.</p>
      </div>
      <button className="w-full rounded-2xl border border-moss/40 px-6 py-3 text-sm font-semibold text-moss">
        Invest in a bond
      </button>
    </section>
  );
}
