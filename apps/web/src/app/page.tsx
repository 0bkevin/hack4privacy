import { DashboardShell } from "@/components/dashboard-shell";
import { ImpactTimeline } from "@/components/impact-timeline";
import { InvestorPanel } from "@/components/investor-panel";
import { NgoPanel } from "@/components/ngo-panel";
import { StatusBoard } from "@/components/status-board";

export default function Home() {
  return (
    <DashboardShell>
      <section className="card grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <div className="badge">Confidential Impact Oracle</div>
          <h1 className="text-4xl font-semibold text-ink md:text-5xl">
            Rhizome verifies social outcomes in a TEE and settles impact bonds automatically.
          </h1>
          <p className="text-base text-ink/70">
            NGOs upload encrypted evidence, investors fund projects, and iExec confidential compute returns on-chain
            proof without exposing sensitive data.
          </p>
          <div className="flex flex-wrap gap-3">
            <button className="rounded-full bg-moss px-6 py-3 text-sm font-semibold text-white">
              Create a bond
            </button>
            <button className="rounded-full border border-moss/20 px-6 py-3 text-sm font-semibold text-moss">
              Review projects
            </button>
          </div>
        </div>
        <StatusBoard />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <NgoPanel />
        <InvestorPanel />
      </section>

      <section className="card">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="badge">Automated Settlement</div>
            <h2 className="section-title">Quarterly audit to payout pipeline</h2>
          </div>
          <button className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white">
            Trigger audit
          </button>
        </div>
        <ImpactTimeline />
      </section>
    </DashboardShell>
  );
}
