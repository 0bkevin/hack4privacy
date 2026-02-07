const timeline = [
  {
    title: "Quarterly audit triggered",
    detail: "Smart contract sends iExec computation request."
  },
  {
    title: "TEE audit runs",
    detail: "Encrypted evidence decrypted only inside the enclave."
  },
  {
    title: "Impact proof on-chain",
    detail: "ImpactScore reported to the Impact Oracle."
  },
  {
    title: "Automatic settlement",
    detail: "Account abstraction distributes principal + yield."
  },
  {
    title: "Web3Mail report",
    detail: "Private impact summary delivered to investors."
  }
];

export function ImpactTimeline() {
  return (
    <ol className="mt-6 grid gap-4 md:grid-cols-5">
      {timeline.map((item, index) => (
        <li key={item.title} className="rounded-2xl border border-ink/10 bg-white/70 p-4">
          <p className="text-xs uppercase tracking-wide text-ink/50">Step {index + 1}</p>
          <p className="mt-2 font-medium text-ink">{item.title}</p>
          <p className="text-sm text-ink/60">{item.detail}</p>
        </li>
      ))}
    </ol>
  );
}
