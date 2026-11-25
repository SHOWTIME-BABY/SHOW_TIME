import type { Preview } from "@storybook/nextjs-vite";
import { Instrument_Sans } from "next/font/google";
import { themes } from "storybook/theming";
import "../src/app/globals.css";
import "./docs.css";
import { ComponentDocs } from "../src/storybook/component-docs";

// Same font setup as the app's layouts (src/app/dev/layout.tsx).
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
});

// Docs pages render outside any story, so the dark class goes on <html> from the start too.
if (typeof document !== "undefined") document.documentElement.classList.add("dark", instrumentSans.variable);

const preview: Preview = {
  // Every component gets a Docs page built from its metadata (.storybook/component-docs.tsx).
  tags: ["autodocs"],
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
    docs: { page: ComponentDocs, theme: themes.dark, toc: false },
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
