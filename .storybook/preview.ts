import type { Preview } from "@storybook/sveltekit";
import "../src/lib/ui/tokens.css";
import { startPad } from "../src/lib/pad/pad-focus.ts";

// The app's shell starts the gamepad layer once; the catalogue does the same, so every story is driven as the app is.
startPad({ canGoBack: () => false });

const preview: Preview = {
  parameters: { layout: "fullscreen", backgrounds: { disable: true } },
};
export default preview;
