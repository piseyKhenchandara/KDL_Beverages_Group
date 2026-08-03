import axe, { type AxeResults, type RunOptions } from "axe-core";
import { expect } from "vitest";

/**
 * Runs axe against a container and asserts there are no violations.
 *
 * Colour-contrast rules are disabled here: jsdom does not compute layout or
 * resolve the Tailwind stylesheet, so axe cannot read real colours. Contrast is
 * covered separately in `tests/a11y/contrast.test.ts`, which checks the tokens
 * directly.
 */
export async function expectNoAxeViolations(
  container: HTMLElement,
  options: RunOptions = {},
) {
  const results: AxeResults = await axe.run(container, {
    rules: {
      "color-contrast": { enabled: false },
      // Landmark/region rules assume a whole document; these tests mount
      // fragments.
      region: { enabled: false },
    },
    ...options,
  });

  const summary = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => node.html),
  }));

  expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
}
