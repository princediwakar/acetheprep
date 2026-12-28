// Path: lib/constants/billing.ts

export interface PricingPlan {
  id: string;
  name: string;
  badge?: string;
  description: string;
  priceUsd: number;
  period: "month" | "quarter";
  billingLabel: string;
  features: string[];
  productId: string; // Dodo Payments Product ID
  highlight?: boolean;
}

export const BILLING_PLANS: Record<"monthly" | "quarterly", PricingPlan> = {
  monthly: {
    id: "monthly",
    name: "Monthly Pro",
    description: "Fix recurring trap mistakes fast with unlimited Trap Forensics and spaced retention drills.",
    priceUsd: 29,
    period: "month",
    billingLabel: "$29 / month",
    productId: process.env.NEXT_PUBLIC_DODO_PRODUCT_MONTHLY || "pdt_monthly_pro",
    features: [
      "Unlimited Trap Forensics & wrong-answer breakdowns",
      "Automated SM-2 Mistake Vault & 2-minute daily refreshers",
      "Personalized weakness sprints targeting your biggest leaks",
      "Unlimited timed practice sets (no 10Q daily cap)",
      "Writing rubric evaluations & score readiness forecast",
    ],
  },
  quarterly: {
    id: "quarterly",
    name: "3-Month Exam Season Pass",
    badge: "Most Popular",
    description: "Your complete 90-day mistake-elimination cycle from baseline diagnostic to test day.",
    priceUsd: 69,
    period: "quarter",
    billingLabel: "$69 / 3 months ($23/mo)",
    productId: process.env.NEXT_PUBLIC_DODO_PRODUCT_QUARTERLY || "pdt_quarterly_pass",
    highlight: true,
    features: [
      "Everything in Monthly Pro",
      "Full 90-day retention loop through exam day",
      "Save 21% compared to monthly billing",
      "Unlimited SM-2 Mistake Engine & weakness sprints",
      "Full score-leak breakdown across every syllabus domain",
    ],
  },
};

export const FREE_TIER_LIMITS = {
  DAILY_MAX_QUESTIONS: 10,
  ALLOWED_SESSION_SIZES: [10],
  ALLOW_CUSTOM_MOCKS: false,
};
