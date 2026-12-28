// Path: lib/actions/study-plan-email.ts
"use server";

import { z } from "zod";
import { resend, SENDER_EMAIL } from "@/lib/email/resend";
import { siteConfig } from "@/config/site";
import { examToSlug } from "@/lib/slugs";

const studyPlanEmailSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  examName: z.string().trim().min(2).max(60),
});

export interface StudyPlanEmailResult {
  success: boolean;
  error?: string;
}

const EXAM_HIGHLIGHTS: Record<string, string[]> = {
  "GMAT Focus": [
    "Day 1–2: Eliminate Positive-Integer & Sign-Reversal traps in Data Sufficiency",
    "Day 3–4: Master the Negation Test on Critical Reasoning Assumption items",
    "Day 5–6: Drill Data Insights pacing (2:15/Q) and the 90-second review-window rule",
    "Day 7: Run a timed 10-question diagnostic and lock missed traps in your Mistake Vault",
  ],
  SAT: [
    "Day 1–2: Lock Module 1 accuracy so you route into the Hard Module 2 (bypass the ~590 cap)",
    "Day 3–4: Catch Desmos extraneous roots & infinite-solution constant traps",
    "Day 5–6: Drill Rhetorical Synthesis & Standard English Conventions boundary rules",
    "Day 7: Re-test your missed domains with spaced recall under exam timing",
  ],
  GRE: [
    "Day 1–2: Apply the 4-Number Rule (0, 1, -1, fractions) on Quantitative Comparison",
    "Day 3–4: Spot algebraic constraint & hidden domain traps in Quant Problem Solving",
    "Day 5–6: Eliminate extreme connotation distractors in Text Completion",
    "Day 7: Take a focused 10-question diagnostic to benchmark your weak spots",
  ],
  "CFA Level 1": [
    "Day 1–2: Lock Ethics Standards (15–20% weight + borderline MPS bump)",
    "Day 3–4: Master 5-step DuPont inversions & cash flow classification traps",
    "Day 5–6: Separate Modified vs Effective Duration on callable bonds",
    "Day 7: Run a mixed high-weight drill targeting your lowest topic band",
  ],
  "IELTS Academic": [
    "Day 1–2: Fix False vs Not Given category errors using the direct-negation audit",
    "Day 3–4: Avoid verbatim keyword lures in List of Headings questions",
    "Day 5–6: Eliminate Task 2 coherence plateaus with structured topic chains",
    "Day 7: Re-check raw Reading/Listening band targets with official rounding rules",
  ],
  "TOEFL iBT": [
    "Day 1–2: Lock your 45-second Speaking structure for 26+ rubric alignment",
    "Day 3–4: Spot counter-evidence synthesis traps in Integrated Writing",
    "Day 5–6: Drill Negative Factual & Inference traps in Reading passages",
    "Day 7: Benchmark your section score gap against your target IELTS equivalent",
  ],
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendStudyPlanEmailAction(
  input: z.input<typeof studyPlanEmailSchema>
): Promise<StudyPlanEmailResult> {
  const parsed = studyPlanEmailSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid email address.",
    };
  }

  const { email, examName } = parsed.data;
  const slug = examToSlug(examName);
  const setupUrl = `${siteConfig.url}/setup?exam=${encodeURIComponent(slug)}`;
  const practiceUrl = `${siteConfig.url}/practice/${slug}`;
  const bullets = EXAM_HIGHLIGHTS[examName] || EXAM_HIGHLIGHTS["GMAT Focus"];

  if (!resend) {
    console.warn("[sendStudyPlanEmailAction] RESEND_API_KEY not configured.");
    return {
      success: false,
      error: "Email delivery is temporarily unavailable. Start your free diagnostic directly below.",
    };
  }

  const listHtml = bullets
    .map(
      (b) =>
        `<li style="margin-bottom:10px;line-height:1.5;color:#1f2937;">${escapeHtml(b)}</li>`
    )
    .join("");

  try {
    const { error } = await resend.emails.send({
      from: SENDER_EMAIL,
      to: email,
      subject: `Your 7-Day ${examName} Trap Fix Plan`,
      html: `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111827;">
          <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#4f46e5;margin:0 0 8px;">AceThePrep</p>
          <h1 style="font-size:22px;line-height:1.3;margin:0 0 12px;">Your 7-Day ${escapeHtml(examName)} Trap Fix Plan</h1>
          <p style="font-size:14px;line-height:1.6;color:#4b5563;margin:0 0 18px;">
            Most score plateaus happen from repeating the same 3–5 trap patterns — not from lacking hours of study. Here is your highest-ROI sequence for the next week:
          </p>
          <ul style="padding-left:20px;font-size:14px;margin:0 0 24px;">
            ${listHtml}
          </ul>
          <a href="${setupUrl}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 20px;border-radius:10px;">
            Take Your Free 5-Minute ${escapeHtml(examName)} Diagnostic &rarr;
          </a>
          <p style="font-size:12px;color:#6b7280;margin:24px 0 0;line-height:1.5;">
            Want to practice right away without signing up? Browse free ${escapeHtml(examName)} topic drills at
            <a href="${practiceUrl}" style="color:#4f46e5;">${practiceUrl}</a>.
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("[sendStudyPlanEmailAction] Resend error:", error);
      return {
        success: false,
        error: "Could not send email right now. Please try again shortly.",
      };
    }

    return { success: true };
  } catch (err) {
    console.error("[sendStudyPlanEmailAction] Unexpected error:", err);
    return {
      success: false,
      error: "Could not send email right now. Please try again shortly.",
    };
  }
}
