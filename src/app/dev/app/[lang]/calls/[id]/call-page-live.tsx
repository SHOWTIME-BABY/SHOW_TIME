"use client";

import { CallPage } from "@/components/artist-app/call-page";
import { followVenue } from "../../../actions";

type Props = Omit<React.ComponentProps<typeof CallPage>, "onFollow" | "onApply" | "onWithdraw"> & {
  venueId?: string;
  /** Only an act follows a venue. */
  canFollow: boolean;
};

// The artist Call page with Follow wired to the test project. Applying comes next sprint.
export function CallPageLive({ venueId, canFollow, ...props }: Props) {
  return (
    <CallPage
      {...props}
      onFollow={(following) => {
        if (canFollow && venueId) followVenue(venueId, following).catch((error) => console.error(error));
      }}
    />
  );
}
