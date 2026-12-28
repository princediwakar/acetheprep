// Path: app/practice/[exam]/[subject]/[domain]/page.tsx

import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { TopicPracticeDrill } from "@/components/practice/TopicPracticeDrill";
import ExamCTABanner from "@/components/practice/ExamCTABanner";
import StructuredData, {
  breadcrumbSchema,
  faqPageSchema,
} from "@/components/seo/StructuredData";
import Link from "next/link";
import type { Question } from "@/lib/schemas/quiz";
import type { WithContext } from "schema-dts";
import {
  resolvePracticeParams,
  getAllTaxonomyEntries,
  examToSlug,
  subjectToSlug,
  domainToSlug,
} from "@/lib/slugs";
import { siteConfig } from "@/config/site";
import taxonomyRaw from "@/lib/taxonomies.json";
import demoQuestionsRaw from "@/lib/demo-questions.json";
import { ALL_BANKS, getBankQuestionsForDomain } from "@/lib/data/banks";
import { getDomainKnowledge } from "@/lib/curriculum-knowledge";
import {
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  BookOpen,
  Calculator,
  HelpCircle,
} from "lucide-react";
import { getGuidesForCurriculum } from "@/lib/mdx";
import { DomainCorePrinciples } from "@/components/practice/DomainCorePrinciples";
import { DomainFaqSection } from "@/components/practice/DomainFaqSection";

function getDomainQuestions(
  examName: string,
  subjectName: string,
  domainName: string,
): Question[] {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const normExam = norm(examName);
  const normSubject = norm(subjectName);
  const normDomain = norm(domainName);

  // 1. Direct match on exam + subject + domain
  let matches = ALL_BANKS.filter((q) => {
    const qExam = norm(q.exam_name);
    const qSubject = norm(q.subject);
    const qDomain = norm(q.skill_domain);
    const examMatch = qExam === normExam || qExam.includes(normExam) || normExam.includes(qExam);
    const subjectMatch = !qSubject || qSubject === normSubject || qSubject.includes(normSubject) || normSubject.includes(qSubject);
    const domainMatch = qDomain === normDomain || qDomain.includes(normDomain) || normDomain.includes(qDomain);
    return examMatch && subjectMatch && domainMatch;
  });

  // 2. Domain match across exam
  if (matches.length === 0) {
    matches = ALL_BANKS.filter((q) => {
      const qExam = norm(q.exam_name);
      const qDomain = norm(q.skill_domain);
      const examMatch = qExam === normExam || qExam.includes(normExam) || normExam.includes(qExam);
      const domainMatch = qDomain === normDomain || qDomain.includes(normDomain) || normDomain.includes(qDomain);
      return examMatch && domainMatch;
    });
  }

  // 3. Subject-level match within the exam
  if (matches.length === 0) {
    matches = ALL_BANKS.filter((q) => {
      const qExam = norm(q.exam_name);
      const qSubject = norm(q.subject);
      const examMatch = qExam === normExam || qExam.includes(normExam) || normExam.includes(qExam);
      const subjectMatch = qSubject === normSubject;
      return examMatch && subjectMatch;
    });
  }

  // 4. Any question in the exam bank
  if (matches.length === 0) {
    matches = ALL_BANKS.filter((q) => {
      const qExam = norm(q.exam_name);
      return qExam === normExam || qExam.includes(normExam) || normExam.includes(qExam);
    });
  }

  return matches.map((q) => ({
    question_text: q.question_text,
    passage: q.passage,
    passage_id: q.passage_id,
    options: q.options,
    correct_option: q.correct_option,
    explanation: q.explanation || "",
    distractor_analysis: q.distractor_analysis,
    skill_domain: q.skill_domain || domainName,
    misconception: q.misconception,
    time_estimate_seconds: q.time_estimate_seconds,
    difficulty_tier: (q.difficulty_tier === 1
      ? "foundation"
      : q.difficulty_tier === 2
      ? "application"
      : "advanced") as "foundation" | "application" | "advanced",
    topics: [q.skill_domain || domainName, subjectName],
  }));
}


// ---- Types ----

interface PracticePageProps {
  params: Promise<{ exam: string; subject: string; domain: string }>;
}

interface PracticeRow {
  questions_json: Question[];
}

const baseUrl = siteConfig.url;

// ---- generateStaticParams ----
export async function generateStaticParams() {
  const entries = getAllTaxonomyEntries();
  return entries.map((e) => ({
    exam: e.examSlug,
    subject: e.subjectSlug,
    domain: e.domainSlug,
  }));
}

const MIN_DIRECT_QUESTIONS_FOR_INDEX = 3;

function countDirectDomainQuestions(examName: string, domainName: string): number {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const normExam = norm(examName);
  const normDomain = norm(domainName);
  let count = 0;
  for (const q of ALL_BANKS) {
    const qExam = norm(q.exam_name);
    const qDomain = norm(q.skill_domain);
    const examMatch =
      qExam === normExam || qExam.includes(normExam) || normExam.includes(qExam);
    const domainMatch =
      qDomain === normDomain || qDomain.includes(normDomain) || normDomain.includes(qDomain);
    if (examMatch && domainMatch) count++;
  }
  return count;
}

// ---- generateMetadata ----

export async function generateMetadata({
  params,
}: PracticePageProps): Promise<Metadata> {
  const { exam, subject, domain } = await params;
  const resolution = resolvePracticeParams(exam, subject, domain);

  const examName = resolution.canonicalExam;
  const subjectName = resolution.canonicalSubject;
  const domainName = resolution.canonicalDomain;

  const directCount = countDirectDomainQuestions(examName, domainName);
  const isIndexable = directCount >= MIN_DIRECT_QUESTIONS_FOR_INDEX;

  const title = `${domainName} Practice Questions (${examName})`;
  const description = `Free ${domainName} practice questions for ${examName} ${subjectName} with step-by-step solutions and distractor trap breakdowns.`;

  const canonicalUrl = `${baseUrl}${resolution.canonicalPath}`;

  return {
    title,
    description,
    robots: isIndexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: [
        {
          url: `${baseUrl}/api/og?type=practice&title=${encodeURIComponent(domainName)}&topic=${encodeURIComponent(examName)}`,
          width: 1200,
          height: 630,
        },
      ],
    },
    keywords: [
      domainName,
      subjectName,
      examName,
      "practice questions",
      "free test prep",
      "distractor analysis",
      "AI-generated questions",
      `${examName} preparation`,
      `${domainName} notes`,
      `${domainName} formulas`,
    ],
  };
}

// ---- Page Component ----

export default async function PracticePage({ params }: PracticePageProps) {
  const { exam, subject, domain } = await params;
  const resolution = resolvePracticeParams(exam, subject, domain);

  // If accessed via non-canonical path (e.g. legacy /practice/JEE%20Main/...), 301 redirect to canonical slug
  if (resolution.isValid && !resolution.isCanonicalSlug) {
    permanentRedirect(resolution.canonicalPath);
  }

  const examName = resolution.canonicalExam;
  const subjectName = resolution.canonicalSubject;
  const domainName = resolution.canonicalDomain;

  let row: PracticeRow | null = null;

  try {
    const { data, error } = await supabaseAdmin
      .from("practice_questions")
      .select("questions_json")
      .eq("exam_name", examName)
      .eq("subject", subjectName)
      .eq("domain", domainName)
      .single();

    if (!error && data) {
      row = data as unknown as PracticeRow;
    }
  } catch {
    // Graceful fallback to verified curriculum below
  }

  const taxonomyMap = taxonomyRaw as unknown as Record<
    string,
    Record<string, string[]>
  >;
  const isCurriculumDomain =
    taxonomyMap[examName]?.[subjectName]?.includes(domainName);

  if (!isCurriculumDomain) {
    notFound();
  }

  let questions: Question[] = [];
  if (row && Array.isArray(row.questions_json) && row.questions_json.length > 0) {
    questions = row.questions_json;
  } else {
    // Primary retrieval: authentic verified master question bank for this domain
    questions = getDomainQuestions(examName, subjectName, domainName);

    // Graceful fallback to verified demo questions if domain is not yet in the bank
    if (questions.length === 0) {
      const demoMap = demoQuestionsRaw as unknown as {
        exams: Record<string, { question: Question }>;
      };
      const sampleQuestion = demoMap.exams[examName]?.question;

      if (sampleQuestion) {
        questions = [
          {
            ...sampleQuestion,
            skill_domain: domainName,
            topics: [domainName, subjectName],
          },
        ];
      } else {
        notFound();
      }
    }
  }

  const examSlug = examToSlug(examName);
  const subjectSlug = subjectToSlug(subjectName);
  const domainSlug = domainToSlug(domainName);

  // Get rich curriculum domain knowledge & FAQs
  const knowledge = getDomainKnowledge(examName, subjectName, domainName);

  // Get all domains in this subject and compute sequential progression
  const domainsInSubject = taxonomyMap[examName]?.[subjectName] || [];
  const currentIndex = domainsInSubject.indexOf(domainName);
  const prevDomain = currentIndex > 0 ? domainsInSubject[currentIndex - 1] : null;
  const nextDomain =
    currentIndex >= 0 && currentIndex < domainsInSubject.length - 1
      ? domainsInSubject[currentIndex + 1]
      : null;

  // Get other sibling domains in this subject for topological internal linking
  const siblingDomains = domainsInSubject.filter((d) => d !== domainName);

  // In-memory retrieval of authoritative psychometric guides for this curriculum track (0ms latency)
  const relatedGuides = await getGuidesForCurriculum(examName, domainName, 2);

  // High-yield individual questions for deep-dive crawlability and practice
  const deepDiveQuestions = getBankQuestionsForDomain(examName, domainName, 8);

  // Contextual score calculator / converter tool link for internal linking mesh
  const EXAM_TOOL_MAP: Record<string, { title: string; href: string }> = {
    "GMAT Focus": {
      title: "GMAT Focus Score Calculator & Percentile Calibrator",
      href: "/tools/gmat-focus-score-calculator",
    },
    SAT: {
      title: "Digital SAT Score Calculator & Adaptive Routing Simulator",
      href: "/tools/digital-sat-score-calculator",
    },
    GRE: {
      title: "Official GRE to GMAT Focus Score Concordance Converter",
      href: "/tools/gre-to-gmat-converter",
    },
    "CFA Level 1": {
      title: "CFA Level 1 Score Calculator & Minimum Passing Score (MPS) Model",
      href: "/tools/cfa-level-1-score-calculator",
    },
    "IELTS Academic": {
      title: "IELTS Band Score Calculator & Official Rounding Simulator",
      href: "/tools/ielts-band-score-calculator",
    },
    "TOEFL iBT": {
      title: "TOEFL iBT to IELTS Band Concordance Converter",
      href: "/tools/toefl-to-ielts-converter",
    },
  };
  const matchingTool = EXAM_TOOL_MAP[examName];

  // Build breadcrumb items with clean canonical URLs
  const breadcrumbItems = [
    { name: "Home", url: baseUrl },
    { name: "Practice", url: `${baseUrl}/practice` },
    { name: examName, url: `${baseUrl}/practice/${examSlug}` },
    {
      name: subjectName,
      url: `${baseUrl}/practice/${examSlug}/${subjectSlug}`,
    },
    {
      name: domainName,
      url: `${baseUrl}/practice/${examSlug}/${subjectSlug}/${domainSlug}`,
    },
  ];

  // Build structured data schemas
  const quizSchema: WithContext<any> = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: `${domainName} Practice Questions - ${examName}`,
    description: `Free ${domainName} practice questions for ${examName} ${subjectName}. Cognitive-science distractor analysis explains why specific wrong answers are chosen.`,
    educationalLevel: examName,
    about: { "@type": "Thing", name: domainName },
    hasPart: questions.map((q) => ({
      "@type": "Question",
      eduQuestionType: "Multiple choice",
      learningResourceType: "Practice problem",
      name:
        q.question_text.length > 110
          ? q.question_text.slice(0, 107) + "..."
          : q.question_text,
      text: q.question_text,
      suggestedAnswer: Object.entries(q.options).map(([label, text]) => ({
        "@type": "Answer",
        text: `${label}) ${text}`,
        comment: q.distractor_analysis?.[label as "A" | "B" | "C" | "D"]
          ? `Common misconception: ${q.distractor_analysis[label as "A" | "B" | "C" | "D"]}`
          : undefined,
      })),
      acceptedAnswer: {
        "@type": "Answer",
        text: `${q.correct_option}) ${q.options[q.correct_option] ?? ""}`,
        comment: q.explanation || "Correct step-by-step mathematical or logical solution.",
      },
    })),
  } as WithContext<any>;

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${examName} ${subjectName}: ${domainName}`,
    description: `Curriculum-verified diagnostic module and spaced repetition drills for ${domainName} in ${examName}.`,
    provider: {
      "@type": "Organization",
      name: siteConfig.name,
      sameAs: siteConfig.url,
    },
    educationalLevel: examName,
  };

  return (
    <>
      <StructuredData
        schema={breadcrumbSchema(breadcrumbItems) as WithContext<any>}
      />
      <StructuredData schema={quizSchema} />
      <StructuredData schema={courseSchema as WithContext<any>} />
      <StructuredData
        schema={faqPageSchema(knowledge.faqs) as WithContext<any>}
      />

      <div className="mx-auto max-w-4xl pt-20 sm:pt-22 pb-16 px-4 sm:px-6">
        {/* Breadcrumb navigation */}
        <nav aria-label="Breadcrumb" className="mb-3">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <li>
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
            </li>
            <li className="select-none text-slate-400">/</li>
            <li>
              <Link
                href="/practice"
                className="hover:text-primary transition-colors"
              >
                Practice
              </Link>
            </li>
            <li className="select-none text-slate-400">/</li>
            <li>
              <Link
                href={`/practice/${examSlug}`}
                className="hover:text-primary transition-colors"
              >
                {examName}
              </Link>
            </li>
            <li className="select-none text-slate-400">/</li>
            <li>
              <Link
                href={`/practice/${examSlug}/${subjectSlug}`}
                className="hover:text-primary transition-colors"
              >
                {subjectName}
              </Link>
            </li>
            <li className="select-none text-slate-400">/</li>
            <li className="font-semibold text-primary truncate max-w-[200px] sm:max-w-none">
              {domainName}
            </li>
          </ol>
        </nav>

        {/* Compact Page Heading */}
        <div className="mb-5">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified Syllabus
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-500">
              <TrendingUp className="h-3.5 w-3.5" />
              {knowledge.weightageTier}
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              {knowledge.typicalQuestionCount}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 font-heading">
            {domainName} Practice Questions & Solutions
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
            Authentic {examName} ({subjectName}) practice problems with step-by-step solutions showing you exactly why common wrong choices are traps.
          </p>
        </div>

        {/* Center-Stage Interactive Topic Practice Drill */}
        <div className="mb-8">
          <TopicPracticeDrill
            questions={questions}
            examName={examName}
            subjectName={subjectName}
            domainName={domainName}
          />
        </div>

        {/* Sequential Syllabus Traversal (Prev / Next Topic) */}
        {(prevDomain || nextDomain) && (
          <div className="mb-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prevDomain ? (
              <Link
                href={`/practice/${examSlug}/${subjectSlug}/${domainToSlug(prevDomain)}`}
                className="group rounded-2xl border border-border/80 bg-card p-4 hover:border-primary/50 transition-all flex items-center gap-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  <ArrowLeft className="h-4 w-4" />
                </div>
                <div className="space-y-0.5 overflow-hidden">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase block">
                    Previous: {subjectName}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">
                    {prevDomain}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextDomain && (
              <Link
                href={`/practice/${examSlug}/${subjectSlug}/${domainToSlug(nextDomain)}`}
                className="group rounded-2xl border border-primary/30 bg-primary/5 p-4 hover:border-primary/60 transition-all flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5 overflow-hidden text-left sm:text-right flex-1">
                  <span className="text-[10px] font-mono text-primary font-semibold uppercase block">
                    Next Topic in {subjectName} →
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">
                    {nextDomain}
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            )}
          </div>
        )}

        {/* Core Principles & Key Formulas & Primary Exam Trap */}
        <div className="mb-10">
          <DomainCorePrinciples
            principles={knowledge.corePrinciples}
            primaryDistractorTrap={knowledge.primaryDistractorTrap}
          />
        </div>

        {/* Individual Exam Question Leaf Pages & Trap Dissections */}
        {deepDiveQuestions.length > 0 && (
          <div className="mb-10 rounded-2xl border border-border/80 bg-card p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-1.5 text-primary text-xs font-mono font-bold uppercase tracking-wider mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Verified Question Bank</span>
                </div>
                <h3 className="text-base font-bold text-foreground">
                  Individual {domainName} Exam Questions &amp; Traps
                </h3>
              </div>
              <span className="text-xs text-muted-foreground font-mono">
                {deepDiveQuestions.length} practice problems
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {deepDiveQuestions.map((item, idx) => (
                <Link
                  key={item.slug}
                  href={`/q/${item.slug}`}
                  className="group rounded-xl border border-border/70 bg-background/50 p-4 hover:border-primary/50 hover:bg-background transition-all flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-mono font-semibold px-2 py-0.5 rounded bg-primary/10 text-primary">
                        Tier {item.question.difficulty_tier} • {item.question.exam_name}
                      </span>
                      <span className="text-muted-foreground font-mono">Q#{idx + 1}</span>
                    </div>
                    <p className="text-xs font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors leading-relaxed">
                      {item.question.question_text.slice(0, 110)}...
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="text-[10px] text-amber-500 font-medium">
                      {item.question.misconception ? "Contains Examiner Trap" : "Verified Solution"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
                      Inspect Trap <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Contextual Score Calculator / Psychometric Tool Mesh */}
        {matchingTool && (
          <div className="mb-10 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/5 via-background to-primary/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center shrink-0 text-primary">
                <Calculator className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono uppercase font-bold text-primary tracking-wider block">
                  Official Psychometric Calculator
                </span>
                <p className="text-sm font-bold text-foreground">
                  {matchingTool.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  Simulate official score concordance, percentile bands, and target university admission percentiles.
                </p>
              </div>
            </div>
            <Link
              href={matchingTool.href}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition shrink-0"
            >
              <span>Launch Tool</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Topological Cross-Links: Related Domains in Subject */}

        {siblingDomains.length > 0 && (
          <div className="mb-10 rounded-2xl border border-border bg-card/60 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-foreground">
                More {subjectName} Topics for {examName}
              </h3>
              <Link
                href={`/practice/${examSlug}/${subjectSlug}`}
                className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
              >
                View all {siblingDomains.length + 1} topics
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {siblingDomains.slice(0, 8).map((sibling) => (
                <Link
                  key={sibling}
                  href={`/practice/${examSlug}/${subjectSlug}/${domainToSlug(sibling)}`}
                  className="rounded-lg border border-border/70 bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground transition-all"
                >
                  {sibling}
                </Link>
              ))}
            </div>
          </div>
        )}


        {/* FAQ Section for SEO / GEO Rich Snippets */}
        <DomainFaqSection
          domainName={domainName}
          examName={examName}
          faqs={knowledge.faqs}
        />

        {/* Authoritative Guides & Psychometric Teardowns */}
        {relatedGuides.length > 0 && (
          <div className="mb-10 rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <h3 className="text-base font-bold text-foreground">
                  {examName} Strategy &amp; Trap Teardowns
                </h3>
              </div>
              <Link
                href="/blog"
                className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
              >
                All research guides
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/blog/${guide.slug}`}
                  className="group rounded-xl border border-border/70 bg-background/50 p-4 hover:border-primary/40 hover:bg-background transition-all flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary font-semibold">
                        {guide.category}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {guide.readTime}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {guide.title}
                    </h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {guide.description}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-border/50 flex items-center text-[11px] font-semibold text-primary gap-1">
                    <span>Read deconstruction</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* CTA Banner */}
        <div className="mt-10">
          <ExamCTABanner examName={examName} />
        </div>
      </div>
    </>
  );
}
