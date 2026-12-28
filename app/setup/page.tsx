import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SetupForm } from "@/components/tutor/SetupForm";
import type { SetupFormPrefill } from "@/components/tutor/SetupForm";
import { SignInButton } from "@/components/SignInButton";
import { MagicLinkForm } from "@/components/auth/MagicLinkForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Metadata } from "next";
import type { SelfAssessment } from "@/types/tutor";
import taxonomy from "@/lib/taxonomies.json";
import { slugToExam, GLOBAL_EXAM_PRIORITY } from "@/lib/slugs";
import { Sparkles, CheckCircle2, ShieldCheck, Zap, Users } from "lucide-react";
import { claimReferralPassAction } from "@/lib/actions/referral";

const TAXONOMY = taxonomy as unknown as Record<string, Record<string, string[]>>;
const EXAM_NAMES = Object.keys(TAXONOMY)
  .filter((k) => k !== "_schema_version")
  .sort((a, b) => {
    const ia = GLOBAL_EXAM_PRIORITY.indexOf(a);
    const ib = GLOBAL_EXAM_PRIORITY.indexOf(b);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });
const EXAM_SUBJECTS: Record<string, string[]> = {};
for (const exam of EXAM_NAMES) {
  EXAM_SUBJECTS[exam] = Object.keys(TAXONOMY[exam] ?? {});
}

export const metadata: Metadata = {
  title: "Exam Profile Setup",
  description: "Set your exam and test date to get a personalized study plan and practice sets.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function SetupPage({
  searchParams,
}: {
  searchParams?: Promise<{ exam?: string; edit?: string; next?: string; plan?: string; ref?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const rawExam = resolvedParams.exam ? decodeURIComponent(resolvedParams.exam).trim() : undefined;
  const initialExam = rawExam ? (slugToExam(rawExam) || (TAXONOMY[rawExam] ? rawExam : undefined)) : undefined;
  const isExplicitEdit = resolvedParams.edit === "true";
  const next = resolvedParams.next;
  const plan = resolvedParams.plan;
  const ref = resolvedParams.ref;

  return (
    <Suspense fallback={<SetupSkeleton />}>
      <SetupPageContent
        initialExam={initialExam}
        isExplicitEdit={isExplicitEdit}
        next={next}
        plan={plan}
        refCode={ref}
      />
    </Suspense>
  );
}

function SetupSkeleton() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg flex-col justify-center px-4 py-12">
      <div className="w-full space-y-6">
        <div className="text-center space-y-2">
          <Skeleton className="h-8 w-56 mx-auto rounded-lg" />
          <Skeleton className="h-4 w-72 mx-auto rounded" />
        </div>
        <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
          <CardContent className="space-y-5 pt-6">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

async function SetupPageContent({
  initialExam,
  isExplicitEdit,
  next,
  plan,
  refCode,
}: {
  initialExam?: string;
  isExplicitEdit: boolean;
  next?: string;
  plan?: string;
  refCode?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const returnUrl =
      next ??
      (plan
        ? `/pricing?plan=${plan}&checkout=true`
        : initialExam
          ? `/setup?exam=${encodeURIComponent(initialExam)}${refCode ? `&ref=${encodeURIComponent(refCode)}` : ""}&autostart=first_test`
          : refCode
            ? `/setup?ref=${encodeURIComponent(refCode)}&autostart=first_test`
            : "/home?autostart=first_test");
    return (
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
        <Card className="w-full rounded-2xl border border-border/80 bg-card p-4 sm:p-6 shadow-xl">
          <CardHeader className="space-y-3 pb-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles className="h-6 w-6" />
            </div>

            {refCode && (
              <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-400">
                <Users className="h-3.5 w-3.5" />
                <span>Study Partner Pass &middot; 7 Days Pro Included</span>
              </div>
            )}

            <CardTitle className="text-2xl font-bold tracking-tight">
              {plan ? "Upgrade to AceThePrep Pro" : "Take your first test"}
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
              {refCode
                ? "Sign in with Google to claim your 7 Days of Free Pro access and start your test."
                : plan
                ? "Sign in with Google to complete your Pro upgrade and unlock full mock exams."
                : initialExam
                  ? `Sign in to take your 5-minute ${initialExam} test and see where you stand.`
                  : "Sign in to take your 5-minute test and find your score leaks. 100% free."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pb-4">
            <SignInButton
              buttonText="Continue with Google"
              returnUrl={returnUrl}
              className="w-full py-6 text-base font-semibold shadow-md cursor-pointer"
            />
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-border/70" />
              <span className="mx-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                or sign in with email
              </span>
              <div className="flex-grow border-t border-border/70" />
            </div>
            <MagicLinkForm returnUrl={returnUrl} />
            <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-muted-foreground border-t border-border/60">
              <span className="flex items-center justify-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Free 5-Min Diagnostic
              </span>
              <span className="flex items-center justify-center gap-1">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Instant Access
              </span>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  // If user signed in with intent to checkout a plan, redirect straight to pricing checkout
  if (plan) {
    redirect(`/pricing?plan=${plan}&checkout=true`);
  }

  // Claim referral if refCode provided and user is authenticated
  if (refCode && refCode !== user.id) {
    try {
      await claimReferralPassAction({ referrerId: refCode });
    } catch (e) {
      console.warn("[SetupPage] Referral claim warning:", e);
    }
  }

  // Load existing active profile
  const { data: profile } = await supabase
    .from("exam_profiles")
    .select("profile_id, exam_name, target_date, active_targets")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  // If user already has an active profile and did NOT explicitly ask to edit, redirect straight to /home
  if (profile && !isExplicitEdit) {
    redirect("/home");
  }

  let prefill: SetupFormPrefill | null = null;

  if (profile) {
    // Load existing self-assessments from concept_mastery
    const { data: masteryRows } = await supabase
      .from("concept_mastery")
      .select("skill_domain, mastery_score")
      .eq("user_id", user.id)
      .eq("exam_profile_id", profile.profile_id)
      .order("skill_domain");

    const subjects = TAXONOMY[profile.exam_name] ?? {};
    const assessments: Record<string, SelfAssessment> = {};

    if (masteryRows && masteryRows.length > 0) {
      for (const [subject, domains] of Object.entries(subjects)) {
        const domainScores = masteryRows.filter((r) => domains.includes(r.skill_domain));
        if (domainScores.length > 0) {
          const avgScore =
            domainScores.reduce((sum, r) => sum + (r.mastery_score ?? 0.25), 0) /
            domainScores.length;
          if (avgScore <= 0.4) assessments[subject] = "weak";
          else if (avgScore <= 0.65) assessments[subject] = "okay";
          else assessments[subject] = "strong";
        } else {
          assessments[subject] = "okay";
        }
      }
    } else {
      // No mastery rows yet — default all subjects to "okay"
      for (const subject of Object.keys(subjects)) {
        assessments[subject] = "okay";
      }
    }

    prefill = {
      exam: profile.exam_name,
      targetDate: profile.target_date,
      assessments,
      isExisting: true,
      activeTargets: (profile as any).active_targets ?? [],
    };
  } else if (initialExam && TAXONOMY[initialExam]) {
    // New user with exam context from query param: prefill with smart defaults (+90 days)
    const subjects = TAXONOMY[initialExam] ?? {};
    const assessments: Record<string, SelfAssessment> = {};
    for (const subject of Object.keys(subjects)) {
      assessments[subject] = "okay";
    }

    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 90);
    const targetDateISO = defaultDate.toISOString().split("T")[0];

    prefill = {
      exam: initialExam,
      targetDate: targetDateISO,
      assessments,
      isExisting: false,
      activeTargets: [],
    };
  }

  return <SetupForm prefill={prefill} examNames={EXAM_NAMES} examSubjects={EXAM_SUBJECTS} />;
}
