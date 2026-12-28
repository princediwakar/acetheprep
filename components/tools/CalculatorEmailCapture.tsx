// Path: components/tools/CalculatorEmailCapture.tsx
"use client";

import { useState, useTransition } from "react";
import { sendStudyPlanEmailAction } from "@/lib/actions/study-plan-email";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";

interface CalculatorEmailCaptureProps {
  examName: string;
}

export function CalculatorEmailCapture({ examName }: CalculatorEmailCaptureProps) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Enter your email to get the 7-day plan.");
      return;
    }

    startTransition(async () => {
      const result = await sendStudyPlanEmailAction({
        email: trimmed,
        examName,
      });

      if (result.success) {
        setSentTo(trimmed);
      } else {
        setError(result.error || "Unable to send the study plan right now.");
      }
    });
  };

  return (
    <section className="my-8 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-card to-muted/30 p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-lg">
          <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-primary">
            Free 7-Day Trap Fix Plan
          </p>
          <h3 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
            Turn this {examName} score estimate into points.
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Get a crisp 7-day checklist of the highest-yield {examName} traps and pacing benchmarks emailed straight to you — zero spam.
          </p>
        </div>

        <div className="w-full md:w-[340px] shrink-0">
          {sentTo ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs flex items-start gap-2 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Sent to <strong className="font-semibold">{sentTo}</strong>. Check your inbox in ~10 seconds.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-label={`Email address for 7-day ${examName} plan`}
                    className="pl-9 h-10 text-xs sm:text-sm bg-background"
                    disabled={isPending}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="h-10 px-4 text-xs sm:text-sm font-semibold shrink-0 cursor-pointer"
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Send plan
                      <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </>
                  )}
                </Button>
              </div>
              {error && (
                <p className="text-[11px] font-medium text-destructive" role="alert">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
