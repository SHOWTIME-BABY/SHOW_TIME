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
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-inset-md pt-xl pb-inset-md">
      <div className="flex flex-col gap-md">
        <AppLogo layout="stacked" size="lg" />
        <h1 className="text-title-lg font-title">{t.title}</h1>
        <p className="text-body text-muted-foreground">{t.intro}</p>
      </div>

      <div className="mt-auto flex flex-col gap-md pt-xl">
        <Button variant="secondary" size="lg" onClick={onGoogle}>
          <span aria-hidden className="flex size-5 items-center justify-center rounded-full bg-foreground text-caption font-title text-background">
            G
          </span>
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
        </form>
        <p className="text-center text-caption text-muted-foreground">{t.terms}</p>
      </div>
    </div>
  );
}
