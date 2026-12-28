// Path: app/page.tsx
import { Suspense } from "react";
import LandingPage from "@/components/landing/LandingPage";
import type { Metadata } from "next";
import { LANDING_EXAMS, type ExamKey } from "@/components/landing/landing-data";
import { siteConfig } from "@/config/site";
import StructuredData, {
  practiceQuizSchema,
} from "@/components/seo/StructuredData";
import { EXAM_STUDENT_FAQS } from "@/components/landing/student-faqs";

export const metadata: Metadata = {
  title: "GMAT Focus Prep & Trap Forensics — Fix Your Score Leaks | AceThePrep",
  description:
    "Stop repeating the same mistakes on GMAT Focus (plus free SAT, GRE, CFA, IELTS & TOEFL score tools). Diagnose score leaks in 5 minutes, dissect every wrong option, and lock fixes with SM-2 drills.",
  keywords: [
    "GMAT Focus prep",
    "GMAT Focus error log",
    "GMAT trap analysis",
    "GMAT Data Sufficiency practice",
    "GMAT Critical Reasoning traps",
    "GMAT Focus score calculator",
    "GRE to GMAT converter",
    "SM-2 spaced repetition",
  ],
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    title: "GMAT Focus Prep & Trap Forensics — Fix Your Score Leaks | AceThePrep",
    description:
      "Find the exact traps costing you points on GMAT Focus. Free 5-minute diagnostic, trap-by-trap breakdowns, and spaced-repetition mistake drills.",
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GMAT Focus Prep & Trap Forensics | AceThePrep",
    description:
      "Diagnose your exact GMAT Focus score leaks in 5 minutes. Free diagnostic + Trap Forensics + SM-2 mistake retention.",
  },
};

export default function IndexPage() {
  const activeExamKey: ExamKey = "gmat";
  const activeConfig = LANDING_EXAMS[activeExamKey];

  const quizSchema = practiceQuizSchema({
    url: siteConfig.url,
    examName: activeConfig.name,
    domain: activeConfig.questions[0]?.topic || activeConfig.name,
    subject: activeConfig.questions[0]?.section || "Adaptive Practice",
    description: `Authentic ${activeConfig.name} practice questions with step-by-step solutions and misconception breakdowns.`,
    questions: activeConfig.questions.map((q) => ({
      questionText: q.questionText,
      options: Object.entries(q.options).map(([label, text]) => ({ label, text })),
      correctOption: q.correctOption,
      correctText: q.options[q.correctOption],
      distractorAnalysis: {
        [q.trapOption]: `${q.trapName}: ${q.whyTrapFooled}`,
      },
      explanation: `${q.whyCorrectWorks} Core Principle: ${q.tenSecondRule}`,
    })),
  });

  const activeFaqs = EXAM_STUDENT_FAQS[activeExamKey] || EXAM_STUDENT_FAQS.sat;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: activeFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  // Root layout already emits WebSite, Organization, EducationalOrganization,
  // and SoftwareApplication schemas — avoid duplicating them here.
  return (
    <>
      <StructuredData schema={quizSchema as unknown as Record<string, unknown>} />
      <StructuredData schema={faqSchema as unknown as Record<string, unknown>} />
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <LandingPage />
      </Suspense>
    </>
  );
}
