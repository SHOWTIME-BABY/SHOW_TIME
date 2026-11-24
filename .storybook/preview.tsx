import type { Preview } from "@storybook/nextjs-vite";
import { Instrument_Sans } from "next/font/google";
import "../src/app/globals.css";

// Same font setup as the app's layouts (src/app/dev/layout.tsx).
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
});

const preview: Preview = {
  decorators: [
    (Story) => {
      // The app is dark-only (ADR 0002): its pages carry the `dark` class on <html>.
      if (typeof document !== "undefined") {
        document.documentElement.classList.add("dark", instrumentSans.variable);
      }
      return (
        <div className="bg-background p-inset-lg font-sans text-foreground antialiased">
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    layout: "fullscreen",
    backgrounds: { disable: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // Accessibility violations fail the tests (npm run test:components).
      test: "error",
    },
  },
};

export default preview;
