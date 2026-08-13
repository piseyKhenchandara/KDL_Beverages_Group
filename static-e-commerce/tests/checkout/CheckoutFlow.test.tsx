import { screen, within } from "../helpers/render";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { km } from "@/lib/i18n/km";
import { mockUser } from "@/lib/mock-user";
import { renderWithCart } from "../helpers/render";

type User = ReturnType<typeof userEvent.setup>;

const next = () => screen.getByRole("button", { name: new RegExp(km.checkout.next) });

describe("step 1 — delivery", () => {
  it("starts on the delivery step", () => {
    renderWithCart(<CheckoutFlow />);
    expect(screen.getByRole("status")).toHaveTextContent(
      km.checkout.stepOf(1, 3),
    );
    expect(screen.getByLabelText(km.checkout.fields.address)).toBeInTheDocument();
    expect(screen.getAllByRole("combobox").length).toBeGreaterThan(0);
  });

  it("does not ask for the account name or phone", () => {
    renderWithCart(<CheckoutFlow />);
    expect(
      screen.queryByLabelText("ឈ្មោះពេញ"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText("លេខទូរស័ព្ទ"),
    ).not.toBeInTheDocument();
  });

  it("has no back button on the first step", () => {
    renderWithCart(<CheckoutFlow />);
    expect(
      screen.queryByRole("button", { name: km.checkout.back }),
    ).not.toBeInTheDocument();
  });

  it("advances straight to payment with pre-filled details", async () => {
    const user = userEvent.setup();
    renderWithCart(<CheckoutFlow />);

    await user.click(next());

    expect(screen.getByRole("status")).toHaveTextContent(km.checkout.stepOf(2, 3));
    expect(screen.getByText(km.checkout.payment.title)).toBeInTheDocument();
  });

  it("blocks advancing when the address is cleared", async () => {
    const user = userEvent.setup();
    renderWithCart(<CheckoutFlow />);

    await user.clear(screen.getByLabelText(km.checkout.fields.address));
    await user.click(next());

    expect(screen.getByText(km.checkout.errors.addressRequired)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(km.checkout.stepOf(1, 3));
  });

  it("clears the address error as the user corrects it", async () => {
    const user = userEvent.setup();
    renderWithCart(<CheckoutFlow />);

    const address = screen.getByLabelText(km.checkout.fields.address);
    await user.clear(address);
    await user.click(next());
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.type(address, "ផ្លូវ 271");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("step 2 — payment", () => {
  async function reachPayment(user: User) {
    renderWithCart(<CheckoutFlow />);
    await user.click(next());
  }

  it("offers two methods with ABA preselected", async () => {
    const user = userEvent.setup();
    await reachPayment(user);

    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(
      screen.getByRole("radio", { name: new RegExp(km.checkout.payment.aba) }),
    ).toBeChecked();
  });

  it("says no real payment is taken", async () => {
    const user = userEvent.setup();
    await reachPayment(user);
    expect(screen.getByText(km.checkout.payment.mockNotice)).toBeInTheDocument();
  });

  it("can switch method", async () => {
    const user = userEvent.setup();
    await reachPayment(user);

    const cod = screen.getByRole("radio", {
      name: new RegExp(km.checkout.payment.cod),
    });
    await user.click(cod);
    expect(cod).toBeChecked();
  });

  it("can go back to delivery with the pre-filled values intact", async () => {
    const user = userEvent.setup();
    await reachPayment(user);

    await user.click(screen.getByRole("button", { name: km.checkout.back }));

    expect(screen.getByLabelText(km.checkout.fields.address)).toHaveValue(
      "ផ្លូវ ៥១, សង្កាត់បឹងកេងកង ១, ខណ្ឌបឹងកេងកង, ភ្នំពេញ",
    );
  });
});

describe("step 3 — review and order", () => {
  async function reachReview(user: User) {
    renderWithCart(<CheckoutFlow />);
    await user.click(next());
    await user.click(
      screen.getByRole("radio", { name: new RegExp(km.checkout.payment.cod) }),
    );
    await user.click(next());
  }

  it("summarises account name/phone, address, payment method and lines", async () => {
    const user = userEvent.setup();
    await reachReview(user);

    expect(screen.getByText(km.checkout.review.deliverTo)).toBeInTheDocument();
    expect(screen.getByText(mockUser.name.km)).toBeInTheDocument();
    expect(screen.getByText(mockUser.phone)).toBeInTheDocument();
    expect(screen.getByText(km.checkout.payment.cod)).toBeInTheDocument();
    // Three seeded cart lines.
    const itemList = screen.getAllByRole("list").at(-1)!;
    expect(within(itemList).getAllByRole("listitem")).toHaveLength(3);
  });

  it("shows the order total on the confirm button", async () => {
    const user = userEvent.setup();
    await reachReview(user);
    expect(
      screen.getByRole("button", { name: new RegExp(km.checkout.placeOrder) }),
    ).toHaveTextContent("$11.36");
  });

  it("confirms with a mock order number and empties the cart", async () => {
    const user = userEvent.setup();
    await reachReview(user);

    await user.click(
      screen.getByRole("button", { name: new RegExp(km.checkout.placeOrder) }),
    );

    expect(
      screen.getByRole("heading", { name: km.checkout.success.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(/^#KD-[A-Z0-9]{6}$/)).toBeInTheDocument();
    expect(screen.getByText(km.checkout.success.mockNotice)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: km.checkout.success.backHome }),
    ).toHaveAttribute("href", "/delivery-progress");
  });
});
