import { connection } from "next/server";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { mostAskedFirst } from "@/components/artist-onboarding/equipment-order";
import { supabaseServer } from "@/lib/supabase/server";
import { SignUpFlow } from "./flow";
import { SignOutButton } from "./sign-out-button";
import { VenuePage } from "./venue-page";

// The real sign-up against the Supabase TEST project (see docs/roadmap.md, Environments): email
// link or Google, the role, then the artist or venue onboarding, saved. Once saved, this page shows
// what the database holds. Dev only: sign-in waits for the dev's security review.
// Open http://localhost:3000/dev/sign-up/fr (or /en).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function SignUpPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ error?: string; step?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection();
  const { error, step } = await searchParams;
  const copy = artistOnboardingCopy(lang);

  const supabase = await supabaseServer();
  if (!supabase)
    return (
      <Box>
        <h1 className="text-title-md font-title">Supabase isn&rsquo;t set up here</h1>
        <p className="text-body text-muted-foreground">Add the test project&rsquo;s values to .env.local (see .env.example), then restart npm run dev.</p>
      </Box>
    );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <SignUpFlow stage="signUp" copy={copy} lang={lang} genres={[]} equipment={[]} linkError={error === "link"} />;

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile?.role) return <SignUpFlow stage="role" copy={copy} lang={lang} genres={[]} equipment={[]} />;

  if (profile.role === "venue") return <VenuePage supabase={supabase} userId={user.id} email={user.email} lang={lang} step={step} />;

  const { data: artist } = await supabase
    .from("artist_profiles")
    .select(
      "id, name, home_city, home_lat, home_lng, music_embeds, video_links, technical_rider_path, created_at, artist_genres(genre_tags(slug)), artist_members(name, instruments, position), artist_backline_requirements(member_id, equipment_tags(slug))",
    )
    .eq("user_id", user.id)
    .maybeSingle();

  if (!artist) {
    const label = (row: { label_en: string; label_fr: string | null }) => (lang === "fr" ? (row.label_fr ?? row.label_en) : row.label_en);
    const [{ data: genres }, { data: equipment }] = await Promise.all([
      supabase.from("genre_tags").select("slug, label_en, label_fr").order("id"),
      supabase.from("equipment_tags").select("slug, label_en, label_fr").order("id"),
    ]);
    return (
      <SignUpFlow
        stage="artist"
        copy={copy}
        lang={lang}
        genres={(genres ?? []).map((g) => ({ value: g.slug, label: label(g) }))}
        equipment={mostAskedFirst(equipment ?? []).map((e) => ({ value: e.slug, label: label(e) }))}
      />
    );
  }

  return (
    <Box>
      <p className="text-caption font-title tracking-[0.3px] text-muted-foreground uppercase">Saved in the test database</p>
      <h1 className="text-title-md font-title">{artist.name}</h1>
      <p className="text-body text-muted-foreground">
        Signed in as {user.email}. This is what Supabase holds for your act, read back just now. The same rows are in the dashboard&rsquo;s Table Editor (artist_profiles,
        artist_members, artist_genres, artist_backline_requirements).
      </p>
      <p className="flex flex-col gap-1 text-body">
        <a href={`/dev/app/${lang}/profile`} className="text-primary underline">
          Edit your profile
        </a>
        <a href={`/dev/app/${lang}/profile/view`} className="text-primary underline">
          See your profile
        </a>
      </p>
      <pre className="overflow-x-auto rounded-card border bg-card p-inset-md font-mono text-caption text-muted-foreground">{JSON.stringify(artist, null, 2)}</pre>
      <SignOutButton />
    </Box>
  );
}

function Box({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-md px-inset-md pt-xl pb-inset-md">{children}</div>;
}
