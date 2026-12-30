import { render, screen, act } from "../helpers/render";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { BirthdayModal } from "@/components/birthday/BirthdayModal";

describe("BirthdayModal", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("opens after the specified delay and shows the birthday greeting", () => {
    render(<BirthdayModal delayMs={1000} recipientName="Kim" />);

    // Initially modal is not rendered
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Advance timer by 1000ms
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // Now the modal should be visible
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Kim/i)).toBeInTheDocument();
    expect(screen.getByText(/good health|សុខភាពល្អ/i)).toBeInTheDocument();
  });

  it("can be closed via the close button", async () => {
    vi.useRealTimers();
    const user = userEvent.setup();

    render(<BirthdayModal delayMs={0} recipientName="Kim" />);

    // Wait for modal to render
    const closeBtn = await screen.findByRole("button", { name: /Close/i });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(closeBtn);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(sessionStorage.getItem("kdl_birthday_popup_dismissed")).toBe("true");
  });

  it("can be closed via the action button", async () => {
    vi.useRealTimers();
    const user = userEvent.setup();

    render(<BirthdayModal delayMs={0} recipientName="Kim" />);

    const ctaBtn = await screen.findByText(/Thank You|អរគុណ/i);
    await user.click(ctaBtn);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("can be opened immediately via window event", () => {
    render(<BirthdayModal delayMs={999999} recipientName="Kim" />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new CustomEvent("open-birthday-popup"));
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
