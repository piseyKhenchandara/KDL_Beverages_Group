import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { km } from "@/lib/i18n/km";

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{km.shop.filter}</Button>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title={km.shop.filterTitle}
        footer={<Button onClick={() => setOpen(false)}>{km.shop.apply}</Button>}
      >
        <button type="button">first</button>
        <button type="button">second</button>
      </BottomSheet>
    </>
  );
}

describe("BottomSheet", () => {
  it("is not in the document while closed", () => {
    render(<Harness />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens from a trigger and exposes a labelled modal dialog", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: km.shop.filter }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleName(km.shop.filterTitle);
  });

  // The sheet stays mounted briefly after closing to play its exit animation,
  // so these assertions wait for removal rather than checking synchronously.
  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("closes when the backdrop is clicked", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    await user.click(screen.getByTestId("sheet-backdrop"));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("closes from the header close button", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    await user.click(screen.getByRole("button", { name: km.nav.close }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("returns focus to the trigger after closing", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const trigger = screen.getByRole("button", { name: km.shop.filter });
    await user.click(trigger);
    await user.keyboard("{Escape}");

    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("renders footer actions", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    expect(screen.getByRole("button", { name: km.shop.apply })).toBeInTheDocument();
  });

  it("moves focus into the sheet on open", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: km.shop.filter }));

    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("locks background scrolling while open and restores it after", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("calls onClose rather than self-closing, so the parent owns the state", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <BottomSheet open onClose={onClose} title={km.shop.sortTitle}>
        <button type="button">option</button>
      </BottomSheet>,
    );

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
    // Still mounted: visibility is the parent's decision.
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
