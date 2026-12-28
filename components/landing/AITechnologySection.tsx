// Path: components/landing/AITechnologySection.tsx
import { Target, RotateCcw, Clock, SearchCheck } from "lucide-react";

export function AITechnologySection() {
  const pillars = [
    {
      icon: SearchCheck,
      title: "Trap-by-Trap Mistake Forensics",
      subtitle: "See why the wrong answer fooled you",
      description:
        "Most question banks just mark you wrong and print a textbook solution. We dissect the exact mental shortcut or misread behind the option you clicked so you stop falling for the same GMAT trap twice.",
      tag: "Step 1 · Diagnose",
    },
    {
      icon: Target,
      title: "High-Yield Leak Prioritization",
      subtitle: "Fix the 20% of topics costing 80% of your points",
      description:
        "Instead of grinding random questions for months, every practice session targets the highest-weight concepts and trap patterns currently capping your score.",
      tag: "Step 2 · Focus",
    },
    {
      icon: RotateCcw,
      title: "SM-2 Spaced Retention Drills",
      subtitle: "Lock every fix before exam day",
      description:
        "Every question you miss enters your automated Mistake Vault and resurfaces in quick 2-minute micro-drills right before your memory starts to fade — no messy Excel error logs required.",
      tag: "Step 3 · Retain",
    },
    {
      icon: Clock,
      title: "Exam-Speed Pacing Practice",
      subtitle: "Hold accuracy when the clock gets tight",
      description:
        "Train on the real section clock with clean, distraction-free question flows and review benchmarks so timing panic stops turning solvable questions into careless errors.",
      tag: "Step 4 · Execute",
    },
  ];

  return (
    <section className="relative py-16 sm:py-24 border-t border-border/80 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-12">
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3.5 py-1 text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
            The 15-Minute Daily Loop
          </div>

          <h2 className="font-heading text-2xl sm:text-4xl font-normal tracking-tight text-foreground">
            One habit that actually moves your score.
          </h2>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Detect the leak. Dissect why you fell for the trap. Lock the rule in 2-minute daily drills.
            Re-test under real time pressure.
          </p>
        </div>

        {/* 4 Loop Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xs hover:border-foreground/30 transition-all"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center text-foreground">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded border border-border bg-muted/60 text-muted-foreground">
                      {p.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-heading text-lg font-medium text-foreground">
                      {p.title}
                    </h3>
                    <p className="text-xs font-medium text-muted-foreground mt-0.5">
                      {p.subtitle}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {p.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
