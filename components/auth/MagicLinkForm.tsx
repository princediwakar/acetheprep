// Path: components/auth/MagicLinkForm.tsx
"use client";

import { useState, useTransition } from "react";
import { sendMagicLinkAction } from "@/lib/actions/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";

interface MagicLinkFormProps {
  returnUrl?: string;
}

export function MagicLinkForm({ returnUrl }: MagicLinkFormProps) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Enter your email to get a sign-in link.");
      return;
    }

    startTransition(async () => {
      const result = await sendMagicLinkAction({
        email: trimmed,
        returnUrl,
      });

      if (result.success) {
        setSentTo(trimmed);
      } else {
        setError(result.error || "Unable to send sign-in link.");
      }
    });
  };

  if (sentTo) {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-left space-y-1.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Check your inbox</span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          We sent a one-click sign-in link to <span className="font-medium text-foreground">{sentTo}</span>. No password needed.
        </p>
        <button
          type="button"
          onClick={() => {
            setSentTo(null);
            setEmail("");
          }}
          className="text-xs font-medium text-primary hover:underline pt-1"
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5 text-left">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-label="Email address for magic link sign-in"
            className="pl-9 h-11 text-sm"
            disabled={isPending}
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          disabled={isPending}
          className="h-11 px-4 text-sm font-semibold shrink-0 cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
              Sending...
            </>
          ) : (
            "Email Link"
          )}
        </Button>
      </div>
      {error && (
        <p className="text-xs text-destructive font-medium" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
