import type { StorybookConfig } from "@storybook/nextjs-vite";
import tailwindcss from "@tailwindcss/vite";

// Storybook for Showtime's design system: one story per state of each component,
// with accessibility checks (addon-a11y) run as tests (addon-vitest). See design-system/README.md.
const config: StorybookConfig = {
  // Components and screens, plus design review rounds (src/design-review, see CLAUDE.md).
  stories: ["../src/components/**/*.stories.@(ts|tsx)", "../src/brand/**/*.stories.@(ts|tsx)", "../src/design-review/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    // Lets coding agents list components and read their stories through MCP.
    "@storybook/addon-mcp",
  ],
  framework: "@storybook/nextjs-vite",
  staticDirs: ["../public"],
  // The app compiles Tailwind with a Turbopack loader (next.config.ts); Storybook builds with Vite.
  viteFinal: async (viteConfig) => {
    viteConfig.plugins = [...(viteConfig.plugins ?? []), tailwindcss()];
    return viteConfig;
  },
};

export default config;
