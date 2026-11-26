import Link from "next/link";
import { notFound } from "next/navigation";
import { MoreHorizontalIcon, PlusIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  StatusBadge,
  type ApplicationStatus,
  type AvailabilityStatus,
} from "@/components/showtime/status-badge";
import { StepList } from "@/components/showtime/step-list";
import { ChipsDemo, FieldDemo } from "./demos";

// Every design-system component on one page, in the app's dark theme.
// Developer-only: hidden in production. Open http://localhost:3000/dev/components
export default function ComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const availability: AvailabilityStatus[] = ["open", "partially_filled", "filled", "cancelled"];
  const application: ApplicationStatus[] = ["pending", "retained", "accepted", "declined", "withdrawn"];
  const genres = ["Rock", "Jazz", "Electronic", "Hip-hop", "Folk", "Punk"];

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-xl px-inset-md py-xl">
      <header className="flex flex-col gap-sm">
        <p className="text-label text-muted-foreground">Showtime design system</p>
        <h1 className="text-display-sm font-strong">Components</h1>
        <p className="text-body text-muted-foreground">
          shadcn/ui primitives themed by <code>design-system/build/globals.css</code>, then
          Showtime&apos;s own components. Dev only. Screens built with them:{" "}
          <Link href="/dev/venue-onboarding/en" className="text-primary underline underline-offset-2">
            venue onboarding
          </Link>
          .
        </p>
      </header>

      <Section title="Status badge" source="components/showtime/status-badge.tsx · ADR 0004">
        <Row label="Availability (a Call)">
          {availability.map((status) => (
            <StatusBadge key={status} group="availability" status={status} lang="en" />
          ))}
        </Row>
        <Row label="Application">
          {application.map((status) => (
            <StatusBadge key={status} group="application" status={status} lang="en" />
          ))}
        </Row>
        <Row label="French">
          {availability.map((status) => (
            <StatusBadge key={status} group="availability" status={status} lang="fr" />
          ))}
          {application.map((status) => (
            <StatusBadge key={status} group="application" status={status} lang="fr" />
          ))}
        </Row>
      </Section>

      <Section title="Step list" source="components/showtime/step-list.tsx · venue onboarding">
        <div className="max-w-xs">
          <StepList
            aria-label="Venue setup"
            current={1}
            steps={[
              { title: "Basics", description: "Name, type, address", href: "/dev/venue-onboarding/en" },
              { title: "Photos", description: "What artists see first" },
              { title: "Your stage", description: "Gear acts can use" },
              { title: "Review & publish", description: "See it as an artist" },
            ]}
          />
        </div>
      </Section>

      <Section title="Choice chips" source="components/showtime/choice-chips.tsx">
        <ChipsDemo />
      </Section>

      <Section title="Field" source="components/showtime/field.tsx">
        <FieldDemo />
      </Section>

      <Section title="Button" source="components/ui/button.tsx">
        <Row label="Variants">
          <Button>Post a Call</Button>
          <Button variant="secondary">Save draft</Button>
          <Button variant="outline">Retain</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="link">See the venue</Button>
          <Button variant="destructive">Cancel the Call</Button>
        </Row>
        <Row label="Sizes and states">
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Add">
            <PlusIcon />
          </Button>
          <Button disabled>Disabled</Button>
        </Row>
      </Section>

      <Section title="Fields" source="components/ui/input.tsx · textarea.tsx · label.tsx">
        <div className="grid gap-md sm:grid-cols-2">
          <div className="flex flex-col gap-sm">
            <Label htmlFor="venue-name">Venue name</Label>
            <Input id="venue-name" placeholder="La Péniche Lune" />
          </div>
          <div className="flex flex-col gap-sm">
            <Label htmlFor="capacity">Capacity</Label>
            <Input id="capacity" type="number" defaultValue={12} aria-invalid />
            <p className="text-caption text-error">Capacity must be at least 20.</p>
          </div>
          <div className="flex flex-col gap-sm sm:col-span-2">
            <Label htmlFor="message">Message to the venue</Label>
            <Textarea id="message" placeholder="Tell them about your set…" />
          </div>
          <div className="flex flex-col gap-sm">
            <Label htmlFor="disabled">Disabled</Label>
            <Input id="disabled" disabled placeholder="Not editable" />
          </div>
        </div>
      </Section>

      <Section title="Badge" source="components/ui/badge.tsx">
        <Row label="Variants">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
        </Row>
      </Section>

      <Section title="Toggle group" source="components/ui/toggle-group.tsx">
        <Row label="Single">
          <ToggleGroup type="single" defaultValue="calls" variant="outline">
            <ToggleGroupItem value="calls">Calls</ToggleGroupItem>
            <ToggleGroupItem value="bookings">Bookings</ToggleGroupItem>
            <ToggleGroupItem value="past">Past</ToggleGroupItem>
          </ToggleGroup>
        </Row>
        <Row label="Multiple">
          <ToggleGroup type="multiple" defaultValue={["fri", "sat"]}>
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <ToggleGroupItem key={day} value={day.toLowerCase()}>
                {day}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Row>
      </Section>

      <Section title="Tabs" source="components/ui/tabs.tsx">
        <Tabs defaultValue="applicants">
          <TabsList>
            <TabsTrigger value="applicants">Applicants</TabsTrigger>
            <TabsTrigger value="retained">Shortlisted</TabsTrigger>
            <TabsTrigger value="lineup">Lineup</TabsTrigger>
          </TabsList>
          <TabsContent value="applicants" className="text-body text-muted-foreground">
            7 artists applied.
          </TabsContent>
          <TabsContent value="retained" className="text-body text-muted-foreground">
            2 retained.
          </TabsContent>
          <TabsContent value="lineup" className="text-body text-muted-foreground">
            1 of 3 acts confirmed.
          </TabsContent>
        </Tabs>
      </Section>

      <Section title="Overlays" source="dialog.tsx · sheet.tsx · popover.tsx · dropdown-menu.tsx">
        <Row label="Open each one">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm The Gloomies?</DialogTitle>
                <DialogDescription>
                  They join the lineup for Fri 12 Dec. The other applicants stay pending.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">Not yet</Button>
                </DialogClose>
                <Button>Confirm</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Sheet</Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Apply to this Call</SheetTitle>
                <SheetDescription>La Péniche Lune · Fri 12 Dec</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-sm px-4">
                <Label htmlFor="sheet-message">Message</Label>
                <Textarea id="sheet-message" placeholder="Tell them about your set…" />
              </div>
              <SheetFooter>
                <Button>Send application</Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">Popover</Button>
            </PopoverTrigger>
            <PopoverContent className="text-label">
              Looking for 3 acts. Applications close on 5 Dec.
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="More">
                <MoreHorizontalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Edit the Call</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">Cancel the Call</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </Row>
      </Section>

      <Section title="Command (combobox list)" source="components/ui/command.tsx">
        <Command className="max-w-sm rounded-card border">
          <CommandInput placeholder="Search a genre…" />
          <CommandList>
            <CommandEmpty>No genre found.</CommandEmpty>
            <CommandGroup heading="Genres">
              {genres.map((genre) => (
                <CommandItem key={genre}>{genre}</CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </Section>
    </main>
  );
}

function Section({ title, source, children }: { title: string; source: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-md rounded-card border bg-card p-inset-lg">
      <div className="flex flex-wrap items-baseline justify-between gap-sm">
        <h2 className="text-title-md font-title">{title}</h2>
        <code className="font-mono text-caption text-muted-foreground">{source}</code>
      </div>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-sm">
      <p className="text-caption text-muted-foreground">{label}</p>
      <div className="flex flex-wrap items-center gap-sm">{children}</div>
    </div>
  );
}
