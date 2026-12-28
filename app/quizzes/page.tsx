// Path: app/quizzes/page.tsx
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  PublicQuizzesBrowser,
  type PublicQuizSummary,
} from "@/components/quizzes/PublicQuizzesBrowser";

export const revalidate = 3600;

export default async function QuizzesPage() {
  let quizzes: PublicQuizSummary[] = [];

  try {
    const { data, error } = await supabaseAdmin
      .from("quizzes")
      .select("quiz_id, slug, title, description, subject, topic, difficulty, question_count")
      .eq("is_public", true)
      .eq("status", "ready")
      .order("created_at", { ascending: false })
      .limit(60);

    if (!error && data) {
      quizzes = data as PublicQuizSummary[];
    }
  } catch (err) {
    console.error("[QuizzesPage] Failed to load public quizzes:", err);
  }

  return <PublicQuizzesBrowser quizzes={quizzes} />;
}
