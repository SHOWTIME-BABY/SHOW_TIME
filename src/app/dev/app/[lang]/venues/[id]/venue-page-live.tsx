"use client";

import { useRouter } from "next/navigation";
import { VenuePage } from "@/components/artist-app/venue-page";
import { followVenue } from "../../../actions";

type Props = Omit<React.ComponentProps<typeof VenuePage>, "onFollow"> & {
  venueId: string;
  /** Who's looking: an artist follows for real; a visitor is sent to sign up; a venue can't follow. */
  viewer: "artist" | "visitor" | "venue";
  signUpHref: string;
};

// The venue page with Follow wired to the test project.
export function VenuePageLive({ venueId, viewer, signUpHref, ...props }: Props) {
  const router = useRouter();
  return (
    <VenuePage
      {...props}
      onFollow={(following) => {
        if (viewer === "artist") followVenue(venueId, following).catch((error) => console.error(error));
        else if (viewer === "visitor") router.push(signUpHref);
      }}
    />
  );
}
