// Path: components/quizzes/PublicQuizzesBrowser.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Search, ArrowRight, Layers, Compass } from "lucide-react";

export interface PublicQuizSummary {
  quiz_id: string;
  slug: string | null;
  title: string;
  description: string | null;
  subject: string | null;
  topic: string | null;
  difficulty: string | null;
  question_count: number | null;
}

const SUBJECT_FILTERS = [
  "All",
  "Quantitative Reasoning",
  "Verbal Reasoning",
  "Data Insights",
  "General",
];

interface PublicQuizzesBrowserProps {
  quizzes: PublicQuizSummary[];
}

export function PublicQuizzesBrowser({ quizzes }: PublicQuizzesBrowserProps) {
  const [searchInput, setSearchInput] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");

  const filtered = useMemo(() => {
    const query = searchInput.trim().toLowerCase();
    return quizzes.filter((q) => {
      const subjectStr = (q.subject || "General").toLowerCase();
      const matchesSubject =
        selectedSubject === "All" || subjectStr.includes(selectedSubject.toLowerCase());
      if (!matchesSubject) return false;
      if (!query) return true;
      const haystack = `${q.title} ${q.description || ""} ${q.topic || ""} ${q.subject || ""}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [quizzes, searchInput, selectedSubject]);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-12 px-4 sm:px-6 pt-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Compass className="w-5 h-5 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Public Practice Quizzes
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Browse curated drills and shared tests. Server-rendered for instant loading.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-border/80 bg-card shadow-2xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          {SUBJECT_FILTERS.map((subject) => {
            const isSelected = selectedSubject === subject;
            return (
              <button
                key={subject}
                type="button"
                onClick={() => setSelectedSubject(subject)}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors ${
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/70 hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {subject}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search public tests..."
            className="pl-8 h-8 text-xs bg-background border-border/80"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search public quizzes"
          />
        </div>
      </div>

      {/* SSR-populated Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No quizzes found matching your filter. Try clearing your search or{" "}
          <Link href="/practice" className="text-primary underline underline-offset-4">
            browse our curated exam practice banks
          </Link>
          .
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((q) => {
            const href = `/quiz/${q.slug || q.quiz_id}`;
            return (
              <Link
                key={q.quiz_id}
                href={href}
                className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 hover:border-primary/40 hover:bg-muted/20 transition-all shadow-2xs"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full truncate">
                      {q.subject || q.topic || "General"}
                    </span>
                    {q.question_count ? (
                      <span className="inline-flex items-center gap-1 text-muted-foreground shrink-0">
                        <Layers className="w-3 h-3" />
                        {q.question_count}Q
                      </span>
                    ) : null}
                  </div>
                  <h2 className="text-sm font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                    {q.title}
                  </h2>
                  {q.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {q.description}
                    </p>
                  )}
                </div>
                <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-medium text-primary">
                  <span className="capitalize text-muted-foreground">
                    {q.difficulty || "Mixed"}
                  </span>
                  <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Open quiz <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
