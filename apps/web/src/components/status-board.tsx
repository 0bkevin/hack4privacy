const stats = [
  { label: "Active Projects", value: "18" },
  { label: "Funds Locked", value: "$12.4M" },
  { label: "Next Audit", value: "Mar 31" },
  { label: "Impact Score", value: "96.8%" }
];

const events = [
  {
    title: "Zambezi Vaccination Drive",
    detail: "TEE audit queued · 1,004 records"
  },
  {
    title: "Amazonia Water Clinics",
    detail: "Eligibility check passed · 22 funds"
  },
  {
    title: "Rural Maternal Care",
    detail: "Settlement ready · 1.2M USDC"
  }
];

export function StatusBoard() {
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-ink/10 bg-white/70 p-4">
            <p className="text-xs uppercase tracking-wide text-ink/60">{stat.label}</p>
            <p className="text-2xl font-semibold text-ink">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-ink/10 bg-white/80 p-4">
        <p className="text-xs uppercase tracking-wide text-ink/60">Live Activity</p>
        <ul className="mt-3 space-y-3">
          {events.map((event) => (
            <li key={event.title} className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-ink">{event.title}</p>
                <p className="text-sm text-ink/60">{event.detail}</p>
              </div>
              <span className="h-2 w-2 rounded-full bg-jade" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
