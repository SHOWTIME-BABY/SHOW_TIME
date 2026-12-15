import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { groupChatCopy } from "@/i18n/app/group-chat";
import { sampleArtistGroupChats } from "@/app/dev/fixtures/group-chat";
import { sampleActs, sampleApplications, sampleArtist, sampleCalls, sampleGig, sampleProfile, sampleThreads } from "@/app/dev/fixtures/artist-calls";
import { ArtistAppShell } from "./artist-app-shell";
import { CallFeed } from "./call-feed";
import { CallPage } from "./call-page";
import { MyApplications } from "./my-applications";
import { ArtistInbox } from "./artist-inbox";
import { ArtistProfile } from "./artist-profile";
import { GigPage } from "./gig-page";

// A fixed "today", so groups and countdowns are the same on every run.
const today = "2026-09-12";
const copy = artistAppCopy("en");
const artist = sampleArtist("en");
const calls = sampleCalls("en", today);
const hrefs = { calls: "#", applications: "#", inbox: "#", profile: "#", notifications: "#" };

const meta = {
  title: "Screens/Artist",
  component: CallFeed,
  parameters: { layout: "fullscreen" },
  args: {
    copy,
    lang: "en",
    calls,
    today,
    cities: ["Paris", "Lyon"],
    city: "Paris",
    genres: artist.genres,
    hrefs: { callBase: "#", notifications: "#" },
  },
  render: (args) => (
    <ArtistAppShell copy={copy.shell} active="calls" actName={artist.actName} hrefs={hrefs} unread={{ inbox: true }}>
      <CallFeed {...args} />
    </ArtistAppShell>
  ),
} satisfies Meta<typeof CallFeed>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Feed: Story = {};
export const FeedFrench: Story = { args: { copy: artistAppCopy("fr"), lang: "fr", calls: sampleCalls("fr", today), genres: sampleArtist("fr").genres } };

// Following keeps only followed venues; Clear brings everything back.
export const FeedFilters: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Following" }));
    await expect(canvas.queryByText("La Fabrique Sonore")).toBeNull();
    await expect(canvas.getByText("La Dame de Canton")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
    await expect(canvas.getByText("La Fabrique Sonore")).toBeVisible();
  },
};

// View calendar: the same Calls by date; picking a bright day lists its Calls (decision 17 Nov 2026).
export const FeedCalendar: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "View calendar" }));
    await expect(canvas.getByRole("heading", { name: /Tuesday 15 September/ })).toBeVisible();
    await expect(canvas.getByText("La Dame de Canton")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /17 September/ }));
    await expect(canvas.getByRole("heading", { name: /Thursday 17 September/ })).toBeVisible();
    await expect(canvas.getByText("La Fabrique Sonore")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "View feed" }));
    await expect(canvas.getByRole("heading", { name: "This week" })).toBeVisible();
  },
};

const supersonic = calls.find((c) => c.id === "supersonic-indie")!;

export const CallPageStory: Story = {
  name: "Call page",
  render: () => (
    <ArtistAppShell copy={copy.shell} active="calls" actName={artist.actName} hrefs={hrefs} hideTabsOnPhone>
      <CallPage copy={copy} lang="en" call={supersonic} artist={artist} today={today} backHref="#" />
    </ArtistAppShell>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("The venue has 4 of your 5 backline needs")).toBeVisible();
    await expect(canvas.getByText("2 days left")).toBeVisible();
  },
};

// Shortlisted, and the venue offered the slot: the bar says so and Confirm opens Applications with
// the confirm dialog (Mía, 15 Dec 2026).
export const CallPageOffered: Story = {
  render: () => (
    <CallPage
      copy={copy}
      lang="en"
      call={supersonic}
      artist={artist}
      today={today}
      backHref="#"
      application={{ status: "retained", appliedOn: "2026-09-10", venueConfirmed: true, artistConfirmed: false }}
      confirmHref="/applications?confirm=a-1"
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText(`${supersonic.venue.name} offers you the slot`)).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Confirm" })).toHaveAttribute("href", "/applications?confirm=a-1");
    await expect(canvas.queryByRole("button", { name: "Withdraw application" })).toBeNull();
  },
};

// A logged-out visitor (decisions 21 Nov and 2 Dec 2026): the feed without pay and without the bell.
export const FeedVisitor: Story = {
  args: { signUpHref: "/sign-up", genres: [] },
  render: (args) => <CallFeed {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("Sign up to see the pay").length).toBeGreaterThan(0);
    await expect(canvas.queryByRole("link", { name: "Notifications" })).toBeNull();
  },
};

// The Call page for a visitor: no pay, no backline match, Apply and Follow lead to sign-up.
const notApplied = { ...calls.find((c) => !c.application)!, payType: "other" as const, payAmount: undefined, perks: [] };
export const CallPageVisitor: Story = {
  render: () => <CallPage copy={copy} lang="en" call={notApplied} artist={{ actName: "", personName: "", personInstrument: "", lineup: [], genres: [], backline: [] }} today={today} backHref="#" signUpHref="/sign-up" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Sign up to see the pay" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Sign up to apply" })).toHaveAttribute("href", "/sign-up");
    await expect(canvas.queryByText(/backline needs/)).toBeNull();
  },
};

// On real data before applying is built (sprint 3): Apply is off and says why.
export const CallPageApplySoon: Story = {
  render: () => <CallPage copy={copy} lang="en" call={notApplied} artist={artist} today={today} backHref="#" applyNote={copy.call.applySoon} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Apply now" })).toBeDisabled();
    await expect(canvas.getByText(copy.call.applySoon)).toBeVisible();
  },
};

// Part of the band: nobody picked yet is refused; picking two sends a partial lineup.
const onApply = fn();
export const ApplyPartOfTheBand: Story = {
  render: () => <CallPage copy={copy} lang="en" call={supersonic} artist={artist} today={today} backHref="#" onApply={onApply} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Apply now" }));
    await waitFor(() => expect(screen.getByRole("radio", { name: /Part of the band/ })).toBeVisible());
    await userEvent.click(screen.getByRole("radio", { name: /Part of the band/ }));
    await userEvent.click(screen.getByRole("button", { name: "Send application" }));
    await expect(screen.getByRole("alert")).toHaveTextContent("Pick at least one person.");
    await userEvent.click(screen.getByRole("button", { name: "Vocals + guitar: one more" }));
    await userEvent.click(screen.getByRole("button", { name: "Drums: one more" }));
    await userEvent.type(screen.getByLabelText("Message to the venue"), "Duo set, 40 min.");
    await userEvent.click(screen.getByRole("button", { name: "Send application" }));
    await expect(onApply).toHaveBeenCalledWith({
      availability_id: "supersonic-indie",
      performing_as: "partial",
      lineup: [
        { instrument: "Vocals + guitar", count: 1 },
        { instrument: "Drums", count: 1 },
      ],
      note: "Duo set, 40 min.",
    });
    await waitFor(() => expect(canvas.getByText("Withdraw application")).toBeVisible());
  },
};

// Applications (benchmark artists.md §4): Active / Confirmed / Closed. Confirming an offered slot
// moves the gig to Confirmed.
export const Applications: Story = {
  render: () => (
    <ArtistAppShell copy={copy.shell} active="applications" actName={artist.actName} hrefs={hrefs}>
      <MyApplications copy={copy} lang="en" applications={sampleApplications("en", today)} today={today} hrefs={{ callBase: "#", calls: "#", inbox: "#" }} />
    </ArtistAppShell>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: /Waiting on you/ })).toBeVisible();
    // Offered slot first, then the plain shortlist.
    const yours = canvas.getAllByRole("link").filter((l) => /L’Atelier du Label|Le Truskel/.test(l.textContent ?? ""));
    await expect(yours[0]).toHaveTextContent("L’Atelier du Label");
    await userEvent.click(canvas.getByRole("tab", { name: /Dropped out/ }));
    await expect(canvas.getByText("Point Bascule")).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: /Active/ }));
    await expect(canvas.getAllByRole("button", { name: "Confirm availability" })).toHaveLength(2);
    const popUp = canvas.getByRole("link", { name: /L’Atelier du Label/ }).closest("li")!;
    await userEvent.click(within(popUp).getByRole("button", { name: "Confirm availability" }));
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(dialog).toHaveTextContent("already offered you the slot");
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirm availability" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("You're on the lineup at L’Atelier du Label.");
    await userEvent.click(canvas.getByRole("tab", { name: /Confirmed/ }));
    await expect(canvas.getByText("L’Atelier du Label")).toBeVisible();
    await expect(canvas.getByRole("heading", { name: /Played/ })).toBeVisible();
  },
};

export const ApplicationsFrench: Story = {
  render: () => (
    <ArtistAppShell copy={artistAppCopy("fr").shell} active="applications" actName={artist.actName} hrefs={hrefs}>
      <MyApplications copy={artistAppCopy("fr")} lang="fr" applications={sampleApplications("fr", today)} today={today} hrefs={{ callBase: "#", calls: "#", inbox: "#" }} />
    </ArtistAppShell>
  ),
};

// Inbox (Wonder: Artist Inbox, Artist Message Thread): the list split by who acts next, the open
// conversation beside it on desktop. Sending adds the reply at the end.
const threads = sampleThreads("en", today);
const inboxHrefs = { inboxBase: "#", callBase: "#" };

export const Inbox: Story = {
  render: () => (
    <ArtistAppShell copy={copy.shell} active="inbox" actName={artist.actName} hrefs={hrefs}>
      <ArtistInbox copy={copy} lang="en" threads={threads} today={today} selectedId="a-truskel" hrefs={inboxHrefs} />
    </ArtistAppShell>
  ),
  play: async ({ canvas, userEvent }) => {
    // One list, newest first; a shortlist to answer carries the Confirm pill (review 29 Nov 2026).
    const list = canvas.getByRole("list", { name: "Conversations" });
    await expect(within(list).getAllByRole("listitem")[0]).toHaveTextContent("Le Truskel");
    await expect(within(list).getByRole("link", { name: /La Fabrique Sonore/ })).toBeVisible();
    await expect(within(list).getAllByText("Confirm").length).toBeGreaterThan(0);
    // Past and closed conversations fold away.
    await expect(canvas.queryByRole("list", { name: /Past and closed/ })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /Past and closed/ }));
    await expect(canvas.getByRole("list", { name: /Past and closed/ })).toHaveTextContent("Péniche Lune");
    await expect(canvas.getByText("You're shortlisted. Le Truskel hasn't confirmed yet.")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Message Le Truskel" }), "45 minutes is perfect.{Enter}");
    await expect(canvas.getByText("45 minutes is perfect.")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Message Le Truskel" })).toHaveValue("");
  },
};

export const InboxFrench: Story = {
  render: () => (
    <ArtistAppShell copy={artistAppCopy("fr").shell} active="inbox" actName={artist.actName} hrefs={hrefs}>
      <ArtistInbox copy={artistAppCopy("fr")} lang="fr" threads={sampleThreads("fr", today)} today={today} selectedId="a-popup" hrefs={inboxHrefs} />
    </ArtistAppShell>
  ),
};

// The night's group chat (decision 29 Nov 2026), pinned on top of the Inbox once the venue opened it.
export const InboxGroupChat: Story = {
  render: () => (
    <ArtistAppShell copy={copy.shell} active="inbox" actName={artist.actName} hrefs={hrefs}>
      <ArtistInbox copy={copy} lang="en" threads={threads} today={today} selectedId="group-a-boule" hrefs={{ ...inboxHrefs, gigBase: "#" }} groups={sampleArtistGroupChats("en", today)} groupCopy={groupChatCopy("en")} />
    </ArtistAppShell>
  ),
  play: async ({ canvas, userEvent }) => {
    // Newest first: the group chat, named by its date then the night.
    await expect(within(canvas.getByRole("list", { name: "Conversations" })).getAllByRole("listitem")[0]).toHaveTextContent(/· Garage concert.*Night Tram: Hi!/);
    await expect(canvas.getByRole("heading", { name: /· Garage concert$/ })).toBeVisible();
    const chat = canvas.getByRole("list", { name: "Group chat" });
    // Each writer is named, also for screen readers.
    await expect(within(chat).getAllByText("Velours")[0]).toBeVisible();
    await expect(within(chat).getByText("Night Tram joined the lineup")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Write to everyone…" }), "See you at 18:00.{Enter}");
    await expect(within(chat).getByText("See you at 18:00.")).toBeVisible();
  },
};

// A closed application keeps its conversation readable but closes the composer.
export const InboxClosedThread: Story = {
  render: () => {
    const declined = sampleApplications("en", today).find((a) => a.id === "a-disquaires")!;
    return (
      <ArtistAppShell copy={copy.shell} active="inbox" actName={artist.actName} hrefs={hrefs}>
        <ArtistInbox copy={copy} lang="en" threads={[...threads, { application: declined, messages: [] }]} today={today} selectedId="a-disquaires" hrefs={inboxHrefs} />
      </ArtistAppShell>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("This application is closed, so the conversation is too.")).toBeVisible();
    await expect(canvas.queryByRole("textbox", { name: /Message/ })).toBeNull();
  },
};

// Profile (Wonder: Artist Profile). "See as a venue" hides the owner's controls.
const gigs = sampleApplications("en", today)
  .filter((a) => a.status === "accepted")
  .map((a) => ({ id: a.id, venueName: a.call.venue.name, date: a.call.date, href: "#" }));

export const Profile: Story = {
  render: () => (
    <ArtistAppShell copy={copy.shell} active="profile" actName={artist.actName} hrefs={hrefs}>
      <ArtistProfile copy={copy} lang="en" profile={sampleProfile("en")} gigs={gigs} today={today} hrefs={{ edit: "#", settings: "#" }} />
    </ArtistAppShell>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("Four-piece band · Paris")).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Lineup , 4 people" })).toBeVisible();
    // Checked past gigs show to everyone; the others only to the act, with Add proof.
    await expect(canvas.getByRole("list", { name: "Before Showtime" })).toHaveTextContent("La Dame de Canton");
    await expect(canvas.getByRole("link", { name: "La Mécanique Douce: Add proof" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "See as a venue" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("This is how venues see your profile");
    await expect(canvas.queryByRole("link", { name: "Edit profile" })).toBeNull();
    await expect(canvas.getByRole("heading", { name: "The Low End", level: 2 })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Back to my profile" }));
    await expect(canvas.getByRole("link", { name: "Edit profile" })).toBeVisible();
  },
};

export const ProfileFrench: Story = {
  render: () => (
    <ArtistAppShell copy={artistAppCopy("fr").shell} active="profile" actName={artist.actName} hrefs={hrefs}>
      <ArtistProfile copy={artistAppCopy("fr")} lang="fr" profile={sampleProfile("fr")} gigs={gigs} today={today} hrefs={{ edit: "#", settings: "#" }} />
    </ArtistAppShell>
  ),
};

// Gig page (Wonder: Artist Gig Page): guide card, running order with an open slot, on stage.
// Recommending an act and dropping out (Wonder: Artist Drop Out Sheet).
const gigBoule = sampleGig("en", today, "a-boule")!;
const gigHrefs = { back: "#", message: "#", groupChat: "#group" };

export const Gig: Story = {
  render: () => (
    <ArtistAppShell copy={copy.shell} active="applications" actName={artist.actName} hrefs={hrefs} hideTabsOnPhone>
      <GigPage copy={copy} lang="en" gig={gigBoule} backline={artist.backline} today={today} hrefs={gigHrefs} acts={sampleActs("en")} />
    </ArtistAppShell>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("link", { name: "Download the poster" })).toHaveAttribute("download", "garage-night-poster.jpg");
    // The venue's poster for the night: acts can't replace it.
    await expect(canvas.queryByLabelText("Replace")).toBeNull();
    await expect(canvas.getByRole("region", { name: "Group chat" })).toHaveTextContent("Le Grand Ampli opened a chat with everyone on the lineup.");
    await expect(canvas.getByRole("link", { name: "Open the group chat" })).toHaveAttribute("href", "#group");
    await expect(canvas.getByText("You're on the lineup")).toBeVisible();
    await expect(canvas.getByText("21:30 – 22:15")).toBeVisible();
    await expect(canvas.getByText(/Bring your bass combo amp/)).toBeVisible();
    await expect(canvas.getByText("Fixed rate · €120, paid on the night")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Call Tom" })).toHaveAttribute("href", "tel:+33612345678");
    await userEvent.click(canvas.getByRole("button", { name: "Recommend" }));
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(within(dialog).getByRole("button", { name: /Mira Sol/ })).toBeVisible();
    await userEvent.type(within(dialog).getByRole("searchbox"), "salt");
    await userEvent.click(within(dialog).getByRole("button", { name: /Salt Flats/ }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Recommend Salt Flats" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Le Grand Ampli will review Salt Flats"));
  },
};

// No poster yet, in French: the dashed area where any act on the bill adds it.
export const GigNoPosterFrench: Story = {
  render: () => (
    <ArtistAppShell copy={artistAppCopy("fr").shell} active="applications" actName={artist.actName} hrefs={hrefs} hideTabsOnPhone>
      <GigPage copy={artistAppCopy("fr")} lang="fr" gig={{ ...sampleGig("fr", today, "a-boule")!, poster: undefined }} backline={artist.backline} today={today} hrefs={gigHrefs} acts={sampleActs("fr")} />
    </ArtistAppShell>
  ),
  play: async ({ canvas }) => {
    canvas.getByRole("heading", { name: "Affiche" }).scrollIntoView({ block: "center" });
  },
};

// No poster yet: any act on the bill adds it for everyone (Mía, 15 Dec 2026).
export const GigAddPoster: Story = {
  render: () => (
    <ArtistAppShell copy={copy.shell} active="applications" actName={artist.actName} hrefs={hrefs} hideTabsOnPhone>
      <GigPage copy={copy} lang="en" gig={{ ...gigBoule, poster: undefined }} backline={artist.backline} today={today} hrefs={gigHrefs} acts={sampleActs("en")} onPosterUpload={fn()} />
    </ArtistAppShell>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText(/Made the poster\? Add it/) as HTMLInputElement;
    input.scrollIntoView({ block: "center" });
    await userEvent.upload(input, new File(["x"], "our-poster.png", { type: "image/png" }));
    await expect(canvas.getByText("Added by you")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Download the poster" })).toHaveAttribute("download", "our-poster.png");
  },
};

// One poster per act: the act's own, which it may replace (Mía, 15 Dec 2026). The venue's poster
// for the night (the Gig story) has no Replace.
export const GigOwnPoster: Story = {
  render: () => (
    <ArtistAppShell copy={copy.shell} active="applications" actName={artist.actName} hrefs={hrefs} hideTabsOnPhone>
      <GigPage copy={copy} lang="en" gig={gigBoule} backline={artist.backline} today={today} hrefs={gigHrefs} acts={sampleActs("en")} posterOwn posterReplace onPosterUpload={fn()} onPosterRemove={fn()} />
    </ArtistAppShell>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("Your own poster for this night: share it.")).toBeVisible();
    const input = canvas.getByLabelText("Replace") as HTMLInputElement;
    await userEvent.upload(input, new File(["x"], "low-end-poster.png", { type: "image/png" }));
    await expect(canvas.getByText("Added by you")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Download the poster" })).toHaveAttribute("download", "low-end-poster.png");
    // Removed without replacing it: the dashed area to add one comes back.
    await userEvent.click(canvas.getByRole("button", { name: "Remove" }));
    await expect(canvas.getByLabelText(/Made your poster\? Add it/)).toBeInTheDocument();
  },
};

export const GigDropOut: Story = {
  render: Gig.render,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Can't play anymore/ }));
    const sheet = await screen.findByRole("dialog");
    await waitFor(() => expect(sheet).toBeVisible());
    await expect(sheet).toHaveTextContent("Night Tram and Velours see the slot as open again");
    const drop = within(sheet).getByRole("button", { name: "Drop out of this gig" });
    await userEvent.click(drop);
    await expect(within(sheet).getByText("Pick a reason.")).toBeVisible();
    await expect(within(sheet).getByText(/Write a few words to/)).toBeVisible();
    await userEvent.click(within(sheet).getByRole("radio", { name: "Illness or injury" }));
    await userEvent.type(within(sheet).getByRole("textbox", { name: "Your message" }), "Our drummer broke his wrist.");
    await userEvent.click(drop);
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("You dropped out of this gig"));
    await expect(canvas.getByRole("list", { name: "Lineup" }).textContent).not.toContain("The Low End");
  },
};

export const GigPlayedFrench: Story = {
  render: () => (
    <ArtistAppShell copy={artistAppCopy("fr").shell} active="applications" actName={artist.actName} hrefs={hrefs} hideTabsOnPhone>
      <GigPage copy={artistAppCopy("fr")} lang="fr" gig={sampleGig("fr", today, "a-petitbain")!} backline={sampleArtist("fr").backline} today={today} hrefs={gigHrefs} acts={sampleActs("fr")} />
    </ArtistAppShell>
  ),
};
