"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppLogo } from "@/components/showtime/app-logo";
import { Field, fieldIds } from "@/components/showtime/field";
import { Notice } from "@/components/showtime/notice";
import type { ArtistOnboardingCopy } from "@/i18n/app/artist-onboarding";

type SignUpProps = {
  copy: ArtistOnboardingCopy["signUp"];
  /** Starts Google sign-in (Supabase Auth). */
  onGoogle: () => void;
  /** Sends the magic link (Supabase Auth). A rejected promise shows "couldn't send". */
  onEmail: (email: string) => void | Promise<void>;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sign up or sign in, the same screen for artists and venues (Wonder: Onboarding Sign Up; decision
// 23 Nov 2026). No password: Google, or a link by email. The waitlist email brings back what the
// person already told us. The logo is the app icon beside the name (brand GUIDELINES.md, App header),
// not the name alone as in the Wonder draft.
export function SignUp({ copy: t, onGoogle, onEmail }: SignUpProps) {
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const error = EMAIL.test(email.trim()) ? undefined : t.emailInvalid;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setTried(true);
    if (error || sending) return;
    setSending(true);
    setFailed(false);
    setSentTo(null);
    try {
      await onEmail(email.trim());
      setSentTo(email.trim());
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  return (
    // From the top, the buttons right under the text, the terms right under the button that sends
    // (design review 2026-12-03 round 4; benchmark: Spotify sign-up). The empty space falls below.
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-xl px-inset-md pt-xl pb-inset-md">
      <div className="flex flex-col gap-md">
        <AppLogo layout="stacked" size="lg" />
        <h1 className="text-title-lg font-title">{t.title}</h1>
        <p className="text-body text-muted-foreground">{t.intro}</p>
      </div>

      <div className="flex flex-col gap-md">
        <Button variant="secondary" size="lg" onClick={onGoogle}>
          <GoogleLogo />
          {t.google}
        </Button>
        <p className="flex items-center gap-sm text-caption text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">{t.or}</p>
        <div role="status">
          {sentTo ? <Notice tone="success">{t.sent.replace("{email}", sentTo)}</Notice> : null}
          {failed ? <Notice tone="warning">{t.failed}</Notice> : null}
        </div>
        <form onSubmit={submit} noValidate className="flex flex-col gap-sm">
          <Field label={t.email} htmlFor="sign-up-email" error={tried ? error : undefined} hint={t.noPassword}>
            <Input
              id="sign-up-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder={t.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={tried && !!error}
              aria-describedby={fieldIds("sign-up-email").message}
            />
          </Field>
          <Button type="submit" size="lg" disabled={sending}>
            {t.send}
          </Button>
          <p className="text-center text-caption text-muted-foreground">{t.terms}</p>
        </form>
      </div>
    </div>
  );
}

// Google's "G" in its own colours, as Google's sign-in branding guidelines ask (design review
// 2026-12-03 round 4: the coloured G in our secondary button). Brand colours, not Showtime tokens.
function GoogleLogo() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-5 shrink-0">
      <path fill="#FBBC05" d="M43.6 20.1H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#EA4335" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#34A853" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#4285F4" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}
