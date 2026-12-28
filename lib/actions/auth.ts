// Path: lib/actions/auth.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { siteConfig } from "@/config/site";

const magicLinkSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  returnUrl: z.string().optional(),
});

export interface MagicLinkResult {
  success: boolean;
  error?: string;
}

export async function sendMagicLinkAction(
  input: z.input<typeof magicLinkSchema>
): Promise<MagicLinkResult> {
  const parsed = magicLinkSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid email address.",
    };
  }

  const safeNext =
    parsed.data.returnUrl &&
    parsed.data.returnUrl.startsWith("/") &&
    !parsed.data.returnUrl.startsWith("//")
      ? parsed.data.returnUrl
      : "/home?autostart=first_test";

  const baseUrl =
    process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : siteConfig.url;

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: parsed.data.email,
      options: {
        emailRedirectTo: `${baseUrl}/api/auth/callback?next=${encodeURIComponent(safeNext)}`,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error("sendMagicLinkAction error:", err);
    return {
      success: false,
      error: "Could not send login link. Please try Google sign-in or try again.",
    };
  }
}

export async function signOutAction(): Promise<{ success: boolean }> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch (error) {
    console.error("Server signOutAction error:", error);
  }

  // Purge the full layout and server component tree cache
  revalidatePath("/", "layout");

  return { success: true };
}
