import Link from "next/link";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-moss/60">Rhizome</p>
          <p className="text-lg font-semibold text-ink">Confidential Impact Bonds</p>
        </div>
        <nav className="flex items-center gap-4 text-sm font-medium text-ink/70">
          <Link href="#" className="hover:text-ink">
            NGO Desk
          </Link>
          <Link href="#" className="hover:text-ink">
            Investor Desk
          </Link>
          <Link href="#" className="hover:text-ink">
            Audits
          </Link>
          <button className="rounded-full bg-jade px-4 py-2 text-ink">Connect wallet</button>
        </nav>
      </header>
      <main className="mx-auto grid w-full max-w-6xl gap-8 px-6 pb-16">{children}</main>
    </div>
  );
}
