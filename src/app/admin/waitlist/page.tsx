import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { adminAccess } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Waitlist numbers for the team: http://localhost:3000/admin/waitlist (or showtime.baby/admin/waitlist).
// Password-protected in src/proxy.ts (ADMIN_PASSWORD). Shows no email addresses. Signups whose
// address has "+test" before the @ (name+test@…, name+test2@…) are our own tests: not counted.

type Signup = {
  role: "artist" | "venue";
  detail: string | null; // the venue's name (older artist signups: what they play)
  act_type: "band" | "solo" | null;
  venue_role: "booker" | "owner" | "technical" | "other" | null;
  venue_kind: "bar" | "small" | "medium" | null;
  city: string | null;
  country: string | null; // ISO code, "XX" = other
  locale: "fr" | "en";
  source: string | null;
  confirmed_at: string | null;
  created_at: string;
};

export const instant = false; // Read live on every visit, no prerender.

const DAYS = 30;
const TZ = "Europe/Paris";
const NOT_SAID = "Not said";
const ACT: Record<string, string> = { band: "Band", solo: "Solo" };
const KIND: Record<string, string> = { bar: "Bar", small: "Small (under 300)", medium: "Medium (300–1,000)" };
const VENUE_ROLE: Record<string, string> = { booker: "Booker", owner: "Owner", technical: "Technical", other: "Other" };
const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

export default async function WaitlistDashboard() {
  await connection(); // Always fresh: read on every visit.
  // The proxy asks for the password; checked again here in case a path ever slips past it.
  const access = adminAccess((await headers()).get("authorization"));
  if (access !== "open" && access !== "allowed") notFound();
  const { rows, sample, error } = await loadSignups();
  const now = new Date();

  const artists = rows.filter((r) => r.role === "artist").length;
  const venues = rows.length - artists;
  const confirmed = rows.filter((r) => r.confirmed_at).length;
  const weekAgo = now.getTime() - 7 * 864e5;
  const lastWeek = rows.filter((r) => new Date(r.created_at).getTime() > weekAgo).length;

  const days = lastDays(now, DAYS);
  const perDay = new Map(days.map((d) => [d, { artist: 0, venue: 0 }]));
  for (const r of rows) {
    const bucket = perDay.get(dayKey(new Date(r.created_at)));
    if (bucket) bucket[r.role]++;
  }
  const max = Math.max(1, ...[...perDay.values()].map((d) => d.artist + d.venue));

  const bySource = countBy(rows, (r) => r.source ?? "(direct)");
  const artistRows = rows.filter((r) => r.role === "artist");
  const venueRows = rows.filter((r) => r.role === "venue");
  const byCountry = countBy(rows, (r) => countryName(r.country));
  const byCity = countBy(rows.filter((r) => r.city), (r) => `${cityName(r.city!)}${r.country ? `, ${countryName(r.country)}` : ""}`).slice(0, 15);
  const recent = [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 15);

  return (
    <main className="mx-auto max-w-4xl px-5 py-8 sm:py-12">
      <header className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Waitlist</h1>
        <p className="text-sm text-muted-foreground">
          Updated {fmtTime(now)} · reload for the latest
        </p>
      </header>

      {sample && (
        <p className="mb-6 rounded-lg border border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
          Sample data: Supabase keys aren&apos;t set on this machine. Real numbers show on the deployed site.
        </p>
      )}
      {error && (
        <p className="mb-6 rounded-lg border border-destructive px-4 py-3 text-sm">
          Couldn&apos;t read the waitlist: {error}
        </p>
      )}

      <section aria-label="Totals" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Signed up" value={rows.length} note={`${lastWeek} in the last 7 days`} />
        <Stat label="Artists" value={artists} note={pct(artists, rows.length)} />
        <Stat label="Venues" value={venues} note={pct(venues, rows.length)} />
        <Stat label="Confirmed email" value={confirmed} note={pct(confirmed, rows.length)} />
      </section>

      <section className="mt-10">
        <h2 className="text-base font-semibold">Signups per day</h2>
        <p className="mb-4 text-sm text-muted-foreground">Last {DAYS} days, Paris time</p>
        <div className="flex h-40 items-end gap-[2px] border-b border-border" role="img" aria-label={`Signups per day over the last ${DAYS} days`}>
          {days.map((d, i) => {
            const { artist, venue } = perDay.get(d)!;
            const total = artist + venue;
            return (
              <div key={d} className="group relative flex h-full flex-1 items-end">
                <div
                  className={`w-full rounded-t-[4px] transition-colors ${
                    i === days.length - 1 ? "bg-primary" : "bg-muted-foreground/60 group-hover:bg-muted-foreground"
                  }`}
                  style={{ height: total ? `${(total / max) * 100}%` : 0 }}
                />
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-xs shadow-md group-hover:block">
                  <div className="font-medium">{fmtDay(d)}</div>
                  <div>{total} signup{total === 1 ? "" : "s"}</div>
                  <div className="text-muted-foreground">{artist} artists · {venue} venues</div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{fmtDay(days[0])}</span>
          <span>Today</span>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-base font-semibold">Where they came from</h2>
        <Table
          head={["Link (?ref=)", "Signups", "Share"]}
          rows={bySource.map(([source, n]) => [source, String(n), pct(n, rows.length)])}
          empty="No signups yet."
        />
      </section>

      <section className="mt-10 grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="mb-3 text-base font-semibold">Countries</h2>
          <Table head={["Country", "Signups"]} rows={byCountry.map(([c, n]) => [c, String(n)])} empty="No signups yet." />
        </div>
        <div>
          <h2 className="mb-3 text-base font-semibold">Top cities</h2>
          <Table head={["City", "Signups"]} rows={byCity.map(([c, n]) => [c, String(n)])} empty="No city given yet." />
        </div>
      </section>

      <section className="mt-10 grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="mb-3 text-base font-semibold">Artists</h2>
          <Table
            head={["Band or solo", "Artists"]}
            rows={countBy(artistRows, (r) => (r.act_type ? ACT[r.act_type] : NOT_SAID)).map(([k, n]) => [k, String(n)])}
            empty="No artists yet."
          />
        </div>
        <div>
          <h2 className="mb-3 text-base font-semibold">Venues</h2>
          <Table
            head={["Kind of venue", "Venues"]}
            rows={countBy(venueRows, (r) => (r.venue_kind ? KIND[r.venue_kind] : NOT_SAID)).map(([k, n]) => [k, String(n)])}
            empty="No venues yet."
          />
          <div className="mt-3">
            <Table
              head={["Their role", "Venues"]}
              rows={countBy(venueRows, (r) => (r.venue_role ? VENUE_ROLE[r.venue_role] : NOT_SAID)).map(([k, n]) => [k, String(n)])}
              empty="No venues yet."
            />
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-base font-semibold">Latest signups</h2>
        <Table
          head={["When", "Side", "Details", "Place", "Lang", "From", "Email"]}
          rows={recent.map((r) => [
            fmtTime(new Date(r.created_at)),
            <span key="side" className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">{r.role === "artist" ? "Artist" : "Venue"}</span>,
            details(r),
            [r.city && cityName(r.city), r.country && countryName(r.country)].filter(Boolean).join(", ") || "—",
            r.locale.toUpperCase(),
            r.source ?? "(direct)",
            r.confirmed_at ? (
              <span key="ok" className="inline-flex items-center gap-1 text-success"><span aria-hidden>✓</span>Confirmed</span>
            ) : (
              <span key="wait" className="inline-flex items-center gap-1 text-muted-foreground"><span aria-hidden>·</span>Not yet</span>
            ),
          ])}
          empty="No signups yet."
        />
      </section>
    </main>
  );
}

function Stat({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-1 text-3xl font-semibold tabular-nums">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{note}</div>
    </div>
  );
}

function Table({ head, rows, empty }: { head: string[]; rows: React.ReactNode[][]; empty: string }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left text-muted-foreground">
          <tr>{head.map((h) => <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border">
              {r.map((c, j) => <td key={j} className="px-3 py-2 whitespace-nowrap tabular-nums">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function loadSignups(): Promise<{ rows: Signup[]; sample: boolean; error?: string }> {
  const db = supabaseAdmin();
  if (!db) {
    if (process.env.NODE_ENV !== "production") return { rows: sampleSignups(), sample: true };
    return { rows: [], sample: false, error: "Supabase env vars missing" };
  }
  const { data, error } = await db
    .from("waitlist_signups")
    .select("role, detail, act_type, venue_role, venue_kind, city, country, locale, source, confirmed_at, created_at")
    // our own test signups (name+test…@): left out of every number (Mía, 16 Dec)
    .not("email", "ilike", "%+test%@%")
    .order("created_at", { ascending: false })
    .range(0, 9999);
  if (error) return { rows: [], sample: false, error: error.message };
  return { rows: (data ?? []) as Signup[], sample: false };
}

// Artist: band or solo. Venue: name · kind · their role. Older rows may only have `detail`.
function details(r: Signup) {
  const parts =
    r.role === "artist"
      ? [r.act_type && ACT[r.act_type], r.detail]
      : [r.detail, r.venue_kind && KIND[r.venue_kind], r.venue_role && VENUE_ROLE[r.venue_role]];
  return parts.filter(Boolean).join(" · ") || "—";
}
function countryName(code: string | null) {
  if (!code) return NOT_SAID;
  if (code === "XX") return "Other";
  try {
    return countryNames.of(code) ?? code;
  } catch {
    return code;
  }
}
// "paris", "PARIS " and "Paris" count as one city.
function cityName(city: string) {
  const c = city.trim().toLowerCase();
  return c.replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase());
}

function dayKey(d: Date) {
  return d.toLocaleDateString("en-CA", { timeZone: TZ }); // YYYY-MM-DD
}
function lastDays(now: Date, n: number) {
  return Array.from({ length: n }, (_, i) => dayKey(new Date(now.getTime() - (n - 1 - i) * 864e5)));
}
function fmtDay(key: string) {
  return new Date(`${key}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
function fmtTime(d: Date) {
  return d.toLocaleString("en-GB", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
function pct(n: number, total: number) {
  return total ? `${Math.round((n / total) * 100)}%` : "—";
}
function countBy<T>(items: T[], key: (t: T) => string) {
  const m = new Map<string, number>();
  for (const it of items) m.set(key(it), (m.get(key(it)) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

// Local preview only, when Supabase keys aren't on this machine.
function sampleSignups(): Signup[] {
  const sources = [null, "instagram", "newsletter", "flyer-supersonic", null];
  const venueNames = ["Le Supersonic", "La Boule Noire", "Le Point Éphémère", null];
  const places: [string | null, string | null][] = [["Paris", "FR"], ["Lyon", "FR"], ["paris", "FR"], ["Bruxelles", "BE"], ["Marseille", "FR"], [null, null], ["Montréal", "CA"]];
  return Array.from({ length: 64 }, (_, i) => ({
    role: i % 3 === 0 ? "venue" : "artist",
    detail: i % 3 === 0 ? venueNames[i % venueNames.length] : null,
    act_type: i % 3 === 0 ? null : (["band", "solo", null] as const)[i % 3],
    venue_role: i % 3 === 0 ? (["booker", "owner", "technical", null] as const)[i % 4] : null,
    venue_kind: i % 3 === 0 ? (["bar", "small", "medium"] as const)[(i / 3) % 3] : null,
    city: places[i % places.length][0],
    country: places[i % places.length][1],
    locale: i % 4 === 0 ? "en" : "fr",
    source: sources[i % sources.length],
    confirmed_at: i % 5 === 0 ? null : new Date().toISOString(),
    created_at: new Date(Date.now() - ((i * i * 37 + i * 131) % (DAYS * 24)) * 36e5).toISOString(),
  }));
}
