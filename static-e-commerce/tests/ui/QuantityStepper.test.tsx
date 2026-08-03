import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { km } from "@/lib/i18n/km";

/** Wrapper that actually holds state, so clamping is exercised end to end. */
function Harness({ initial = 1, min, max }: { initial?: number; min?: number; max?: number }) {
  const [value, setValue] = useState(initial);
  return <QuantityStepper value={value} onChange={setValue} min={min} max={max} />;
}

const dec = () => screen.getByRole("button", { name: km.product.decrease });
const inc = () => screen.getByRole("button", { name: km.product.increase });
const value = () => screen.getByLabelText(km.product.quantity);

describe("QuantityStepper", () => {
  it("renders the current value", () => {
    render(<Harness initial={3} />);
    expect(value()).toHaveTextContent("3");
  });

  it("increments and decrements", async () => {
    const user = userEvent.setup();
    render(<Harness initial={2} />);

    await user.click(inc());
    expect(value()).toHaveTextContent("3");

    await user.click(dec());
    expect(value()).toHaveTextContent("2");
  });

  it("cannot go below the minimum of 1", async () => {
    const user = userEvent.setup();
    render(<Harness initial={1} />);

    expect(dec()).toBeDisabled();
    await user.click(dec());
    expect(value()).toHaveTextContent("1");
  });

  it("honours a custom minimum", async () => {
    const user = userEvent.setup();
    render(<Harness initial={5} min={5} />);

    expect(dec()).toBeDisabled();
    await user.click(inc());
    expect(value()).toHaveTextContent("6");
    expect(dec()).toBeEnabled();
  });

  it("cannot exceed the maximum", async () => {
    const user = userEvent.setup();
    render(<Harness initial={2} max={3} />);

    await user.click(inc());
    expect(value()).toHaveTextContent("3");
    expect(inc()).toBeDisabled();

    await user.click(inc());
    expect(value()).toHaveTextContent("3");
  });

  it("clamps a value handed in above the max", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<QuantityStepper value={10} max={5} onChange={onChange} />);

    expect(inc()).toBeDisabled();
    await user.click(dec());
    expect(onChange).toHaveBeenCalledWith(9);
  });

  it("labels its controls in Khmer for screen readers", () => {
    render(<Harness />);
    expect(dec()).toHaveAccessibleName(km.product.decrease);
    expect(inc()).toHaveAccessibleName(km.product.increase);
  });
});
