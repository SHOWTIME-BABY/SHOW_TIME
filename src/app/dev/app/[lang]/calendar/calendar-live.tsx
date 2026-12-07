"use client";

import { useRouter } from "next/navigation";
import { VenueCalendar } from "@/components/venue-calendar/venue-calendar";
import { cancelCall } from "../../call-actions";

type Props = Omit<React.ComponentProps<typeof VenueCalendar>, "onCancel">;

// The venue Calendar with Cancel this night wired to the test project.
export function CalendarLive(props: Props) {
  const router = useRouter();
  return (
    <VenueCalendar
      {...props}
      onCancel={async (call) => {
        const result = await cancelCall(call.id);
        if (result.ok) router.refresh();
        return result.ok;
      }}
    />
  );
}
