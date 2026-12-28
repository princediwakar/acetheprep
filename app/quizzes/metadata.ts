// app/quizzes/metadata.ts
import { Metadata } from "next";
import { siteConfig } from "@/config/site";

const baseUrl = siteConfig.url;
const ogImageUrl = `${baseUrl}/api/og?type=home`;

export const metadata: Metadata = {
  title: "Public Practice Quizzes & Subject Tests | AceThePrep",
  description:
    "Explore community-shared practice quizzes across GMAT Focus, SAT, GRE, CFA, IELTS, and TOEFL with instant explanations.",
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: `${baseUrl}/quizzes`,
  },
  keywords: [
    "practice tests",
    "public quizzes",
    "competitive exam prep",
    "quantitative reasoning tests",
    "verbal reasoning quiz",
    "data insights practice",
    "AI quiz generator",
    "free test prep",
  ],
  openGraph: {
    title: "Public Practice Quizzes & Subject Mock Tests | AceThePrep",
    description: "Explore curated practice tests and drills shared by the test-prep community.",
    url: `${baseUrl}/quizzes`,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: "AceThePrep Public Practice Tests",
      },
    ],
  },
  twitter: {
    title: "Public Practice Quizzes & Subject Mock Tests | AceThePrep",
    description: "Explore curated practice tests and drills shared by the test-prep community.",
    images: [ogImageUrl],
  },
};