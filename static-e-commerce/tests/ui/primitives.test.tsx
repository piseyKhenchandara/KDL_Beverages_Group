import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Badge } from "@/components/ui/Badge";
import { Button, IconButton } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { PriceTag } from "@/components/ui/PriceTag";
import { Rating } from "@/components/ui/Rating";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CartIcon } from "@/components/ui/icons";
import { km } from "@/lib/i18n/km";

describe("PriceTag", () => {
  it("shows only the current price when not discounted", () => {
    render(<PriceTag priceCents={99} />);
    expect(screen.getByText("$0.99")).toBeInTheDocument();
    expect(document.querySelector("s")).toBeNull();
  });

  it("strikes through the original price on sale", () => {
    render(<PriceTag priceCents={499} originalPriceCents={600} />);
    expect(screen.getByText("$4.99")).toBeInTheDocument();
    const struck = document.querySelector("s");
    expect(struck).not.toBeNull();
    expect(struck).toHaveTextContent("$6.00");
  });

  it("ignores an original price that is not actually higher", () => {
    render(<PriceTag priceCents={499} originalPriceCents={499} />);
    expect(document.querySelector("s")).toBeNull();
  });

  it("ignores an original price below the current price", () => {
    render(<PriceTag priceCents={499} originalPriceCents={300} />);
    expect(document.querySelector("s")).toBeNull();
  });
});

describe("Rating", () => {
  it("exposes the value to assistive tech", () => {
    render(<Rating value={4.6} />);
    expect(screen.getByRole("img")).toHaveAccessibleName("4.6 / 5");
  });

  it("renders the numeric value by default and can hide it", () => {
    const { unmount } = render(<Rating value={4.8} />);
    expect(screen.getByText("(4.8)")).toBeInTheDocument();
    unmount();

    render(<Rating value={4.8} showValue={false} />);
    expect(screen.queryByText("(4.8)")).not.toBeInTheDocument();
  });

  it("renders a review count when given", () => {
    render(<Rating value={4} reviewCount={128} />);
    expect(screen.getByText("128")).toBeInTheDocument();
  });

  it("clamps out-of-range values", () => {
    const { unmount } = render(<Rating value={9} />);
    expect(screen.getByRole("img")).toHaveAccessibleName("5.0 / 5");
    unmount();

    render(<Rating value={-2} />);
    expect(screen.getByRole("img")).toHaveAccessibleName("0.0 / 5");
  });
});

describe("Badge", () => {
  it("renders its children", () => {
    render(<Badge tone="sale">-17%</Badge>);
    expect(screen.getByText("-17%")).toBeInTheDocument();
  });
});

describe("Button", () => {
  it("defaults to type=button so it never submits a form by accident", () => {
    render(<Button>ok</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("does not fire when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        ok
      </Button>,
    );

    await user.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("IconButton", () => {
  it("requires and applies an accessible name", () => {
    render(
      <IconButton label={km.header.cartLabel}>
        <CartIcon />
      </IconButton>,
    );
    expect(
      screen.getByRole("button", { name: km.header.cartLabel }),
    ).toBeInTheDocument();
  });
});

describe("Chip", () => {
  it("is a toggle button reporting pressed state", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Chip active onClick={onClick}>
        បន្លែស្រស់
      </Chip>,
    );

    const chip = screen.getByRole("button", { name: /បន្លែស្រស់/ });
    expect(chip).toHaveAttribute("aria-pressed", "true");

    await user.click(chip);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders a labelled remove affordance that does not trigger the chip", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onRemove = vi.fn();
    render(
      <Chip active onClick={onClick} onRemove={onRemove} removeLabel="លុប បន្លែ">
        បន្លែ
      </Chip>,
    );

    await user.click(screen.getByRole("button", { name: "លុប បន្លែ" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("is a plain element when non-interactive", () => {
    render(<Chip>បន្លែ</Chip>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("បន្លែ")).toBeInTheDocument();
  });
});

describe("SectionHeader", () => {
  it("renders a heading without an action by default", () => {
    render(<SectionHeader title={km.sections.bestSeller} />);
    expect(
      screen.getByRole("heading", { name: km.sections.bestSeller }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders a view-all link when given a href", () => {
    render(<SectionHeader title={km.sections.bestSeller} href="/shop" />);
    expect(screen.getByRole("link", { name: /ទាំងអស់/ })).toHaveAttribute(
      "href",
      "/shop",
    );
  });
});
