import { Beef, HeartPulse, Baby, Wheat, Wallet, BellRing, ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui/button";

const FEATURES = [
  {
    icon: Beef,
    title: "Animal records",
    description: "Track cattle, goats, sheep, and poultry with tags, lineage, photos, and weight history.",
  },
  {
    icon: HeartPulse,
    title: "Health tracking",
    description: "Vaccinations, treatments, vet visits, and withdrawal periods — never miss a due date.",
  },
  {
    icon: Baby,
    title: "Breeding & pregnancy",
    description: "Auto-calculated due dates by species, birth records, and lineage-linked offspring.",
  },
  {
    icon: Wheat,
    title: "Feed & inventory",
    description: "Stock levels, consumption logs, and low-stock alerts across every feed type.",
  },
  {
    icon: Wallet,
    title: "Finances",
    description: "Expense and income tracking with per-animal profit and loss reporting.",
  },
  {
    icon: BellRing,
    title: "Reminders",
    description: "Custom and automatic reminders for vaccinations, breeding milestones, and restocks.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
          <Logo size="sm" />
          <nav className="flex items-center gap-2">
            <ButtonLink href="/login" variant="ghost" size="sm">
              Sign in
            </ButtonLink>
            <ButtonLink href="/sign-up" size="sm">
              Get started
            </ButtonLink>
          </nav>
        </div>
      </header>

      <section className="border-b border-border bg-gradient-to-b from-primary-50 to-background dark:from-primary-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center md:px-6 md:py-28">
          <span className="mb-5 inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700 dark:border-primary-800 dark:bg-primary-100 dark:text-primary-900">
            Built for cattle, goats, sheep &amp; chickens
          </span>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-foreground md:text-6xl">
            Whole-farm management for modern livestock operations
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-foreground/60">
            <span className="font-semibold text-primary-700 dark:text-primary-400">Bolemi</span>
            <span className="font-semibold text-accent-500">Rui</span>{" "}
            keeps your herd&nbsp;records, health logs, breeding calendar, feed inventory, and farm finances in one
            place — so nothing slips through the cracks.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/sign-up" size="lg">
              Start managing your farm <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/login" size="lg" variant="secondary">
              I already have an account
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">Everything your farm needs</h2>
          <p className="mt-3 text-foreground/60">One platform, six core workflows, zero spreadsheets.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-xl border border-border bg-surface p-6 shadow-sm">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
                <Icon className="h-5 w-5 text-primary-600" />
              </div>
              <h3 className="text-base font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm text-foreground/60">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-primary-900 text-primary-50">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center md:px-6">
          <h2 className="text-3xl font-semibold tracking-tight">Ready to get your herd organized?</h2>
          <p className="max-w-xl text-primary-100/80">
            Create your farm account in minutes. No spreadsheets, no paper logs — just a clear picture of every
            animal on your farm.
          </p>
          <ButtonLink href="/sign-up" size="lg" variant="accent">
            Create your farm account
          </ButtonLink>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-foreground/50 md:flex-row md:px-6">
          <Logo size="sm" />
          <p>&copy; {new Date().getFullYear()} BolemiRui. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
