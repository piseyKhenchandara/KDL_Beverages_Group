import { screen, within } from "../helpers/render";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CartView } from "@/components/cart/CartView";
import { formatUsd } from "@/lib/format";
import { km } from "@/lib/i18n/km";
import { DELIVERY_FEE_CENTS } from "@/lib/promo-codes";
import { renderWithCart } from "../helpers/render";

const rows = () =>
  within(screen.getByRole("list", { name: km.cart.linesRegion })).getAllByRole("listitem");

/** Removes every line, leaving the cart empty. */
async function emptyTheCart(user: ReturnType<typeof userEvent.setup>) {
  // Re-query each time: the list shrinks as rows are removed.
  for (let i = 0; i < 3; i += 1) {
    const remove = screen
      .getAllByRole("button")
      .find((b) => b.getAttribute("aria-label")?.startsWith("លុប"));
    if (!remove) break;
    await user.click(remove);
  }
}

describe("populated cart", () => {
  it("lists the seeded lines with the item count", () => {
    renderWithCart(<CartView />);
    expect(rows()).toHaveLength(3);
    expect(screen.getByText(km.cart.itemCount(4))).toBeInTheDocument();
  });

  it("says the cart is mock data", () => {
    renderWithCart(<CartView />);
    expect(screen.getByText(km.cart.mockNotice)).toBeInTheDocument();
  });

  it("shows each line's variant and running total", () => {
    renderWithCart(<CartView />);
    // The banana line is 2 × $1.79.
    expect(screen.getByText(formatUsd(358))).toBeInTheDocument();
  });

  it("links to the checkout", () => {
    renderWithCart(<CartView />);
    expect(
      screen.getByRole("link", { name: new RegExp(km.cart.checkout) }),
    ).toHaveAttribute("href", "/checkout");
  });

  it("recomputes the line total and the summary when a quantity changes", async () => {
    const user = userEvent.setup();
    renderWithCart(<CartView />);

    const bananaRow = rows().find((row) =>
      row.textContent?.includes("ចេកណាំវ៉ា") || row.textContent?.includes("ចេក"),
    )!;
    await user.click(
      within(bananaRow).getByRole("button", { name: km.product.increase }),
    );

    // 3 × $1.79
    expect(within(bananaRow).getByText(formatUsd(537))).toBeInTheDocument();
    // Subtotal moves from $9.86 to $11.65.
    expect(screen.getByText(formatUsd(1165))).toBeInTheDocument();
  });

  it("removes a line", async () => {
    const user = userEvent.setup();
    renderWithCart(<CartView />);

    const first = rows()[0];
    const name = within(first).getByRole("heading").textContent!;
    await user.click(
      within(first).getByRole("button", { name: km.cart.removeLine(name) }),
    );

    expect(rows()).toHaveLength(2);
  });

  it("shows the empty state once the last line goes", async () => {
    const user = userEvent.setup();
    renderWithCart(<CartView />);

    await emptyTheCart(user);

    expect(screen.getByText(km.cart.emptyTitle)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: km.cart.continueShopping }),
    ).toHaveAttribute("href", "/shop");
  });

  it("charges delivery on the seeded subtotal, which is under the free threshold", () => {
    renderWithCart(<CartView />);
    expect(screen.getByText(formatUsd(DELIVERY_FEE_CENTS))).toBeInTheDocument();
    expect(screen.getByText(formatUsd(986 + DELIVERY_FEE_CENTS))).toBeInTheDocument();
  });
});

describe("promo code", () => {
  it("rejects an unknown code with an alert", async () => {
    const user = userEvent.setup();
    renderWithCart(<CartView />);

    await user.type(screen.getByLabelText(km.cart.promoPlaceholder), "WRONG");
    await user.click(screen.getByRole("button", { name: km.cart.promoApply }));

    expect(screen.getByRole("alert")).toHaveTextContent(km.cart.promoInvalid);
    expect(screen.queryByText(km.cart.discount)).not.toBeInTheDocument();
  });

  it("applies the known code and adds a discount row", async () => {
    const user = userEvent.setup();
    renderWithCart(<CartView />);

    await user.type(screen.getByLabelText(km.cart.promoPlaceholder), "fresh20");
    await user.click(screen.getByRole("button", { name: km.cart.promoApply }));

    expect(
      screen.getByText(km.cart.promoApplied("FRESH20")),
    ).toBeInTheDocument();
    expect(screen.getByText(km.cart.discount)).toBeInTheDocument();
    // 20% of $9.86 is $1.97.
    expect(screen.getByText(`-${formatUsd(197)}`)).toBeInTheDocument();
  });

  it("clears the error as soon as typing resumes", async () => {
    const user = userEvent.setup();
    renderWithCart(<CartView />);

    const field = screen.getByLabelText(km.cart.promoPlaceholder);
    await user.type(field, "WRONG");
    await user.click(screen.getByRole("button", { name: km.cart.promoApply }));
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.type(field, "X");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("can remove an applied code", async () => {
    const user = userEvent.setup();
    renderWithCart(<CartView />);

    await user.type(screen.getByLabelText(km.cart.promoPlaceholder), "FRESH20");
    await user.click(screen.getByRole("button", { name: km.cart.promoApply }));
    await user.click(screen.getByRole("button", { name: km.cart.promoRemove }));

    expect(screen.queryByText(km.cart.discount)).not.toBeInTheDocument();
    expect(screen.getByLabelText(km.cart.promoPlaceholder)).toBeInTheDocument();
  });
});
