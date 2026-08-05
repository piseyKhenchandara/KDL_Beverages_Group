import { screen, within } from "../helpers/render";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { km } from "@/lib/i18n/km";
import { renderWithCart } from "../helpers/render";

type User = ReturnType<typeof userEvent.setup>;

async function fillDelivery(user: User, overrides: Partial<Record<string, string>> = {}) {
  await user.type(
    screen.getByLabelText(km.checkout.fields.name),
    overrides.name ?? "សុខ សំណាង",
  );
  await user.type(
    screen.getByLabelText(km.checkout.fields.phone),
    overrides.phone ?? "012345678",
  );
  await user.selectOptions(
    screen.getByLabelText(km.checkout.fields.province),
    overrides.province ?? "រាជធានីភ្នំពេញ",
  );
  await user.type(
    screen.getByLabelText(km.checkout.fields.address),
    overrides.address ?? "ផ្ទះលេខ 12, ផ្លូវ 271",
  );
}

const next = () => screen.getByRole("button", { name: new RegExp(km.checkout.next) });

describe("step 1 — delivery", () => {
  it("starts on the delivery step", () => {
    renderWithCart(<CheckoutFlow />);
    expect(screen.getByRole("status")).toHaveTextContent(
      km.checkout.stepOf(1, 3),
    );
    expect(screen.getByLabelText(km.checkout.fields.name)).toBeInTheDocument();
  });

  it("has no back button on the first step", () => {
    renderWithCart(<CheckoutFlow />);
    expect(
      screen.queryByRole("button", { name: km.checkout.back }),
    ).not.toBeInTheDocument();
  });

  it("blocks advancing with an empty form and shows Khmer errors", async () => {
    const user = userEvent.setup();
    renderWithCart(<CheckoutFlow />);

    await user.click(next());

    expect(screen.getAllByRole("alert")).toHaveLength(4);
    expect(screen.getByText(km.checkout.errors.nameRequired)).toBeInTheDocument();
    expect(screen.getByText(km.checkout.errors.phoneRequired)).toBeInTheDocument();
    // Still on step 1.
    expect(screen.getByRole("status")).toHaveTextContent(km.checkout.stepOf(1, 3));
  });

  it("marks invalid fields for assistive tech", async () => {
    const user = userEvent.setup();
    renderWithCart(<CheckoutFlow />);

    await user.click(next());

    const name = screen.getByLabelText(km.checkout.fields.name);
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription(km.checkout.errors.nameRequired);
  });

  it("blocks a malformed phone number specifically", async () => {
    const user = userEvent.setup();
    renderWithCart(<CheckoutFlow />);

    await fillDelivery(user, { phone: "123" });
    await user.click(next());

    expect(screen.getByText(km.checkout.errors.phoneInvalid)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(km.checkout.stepOf(1, 3));
  });

  it("clears errors as the user corrects them", async () => {
    const user = userEvent.setup();
    renderWithCart(<CheckoutFlow />);

    await user.click(next());
    expect(screen.getAllByRole("alert")).toHaveLength(4);

    await fillDelivery(user);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("advances once the form is valid", async () => {
    const user = userEvent.setup();
    renderWithCart(<CheckoutFlow />);

    await fillDelivery(user);
    await user.click(next());

    expect(screen.getByRole("status")).toHaveTextContent(km.checkout.stepOf(2, 3));
    expect(screen.getByText(km.checkout.payment.title)).toBeInTheDocument();
  });
});

describe("step 2 — payment", () => {
  async function reachPayment(user: User) {
    renderWithCart(<CheckoutFlow />);
    await fillDelivery(user);
    await user.click(next());
  }

  it("offers four methods with ABA preselected", async () => {
    const user = userEvent.setup();
    await reachPayment(user);

    expect(screen.getAllByRole("radio")).toHaveLength(4);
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

    const wing = screen.getByRole("radio", {
      name: new RegExp(km.checkout.payment.wing),
    });
    await user.click(wing);
    expect(wing).toBeChecked();
  });

  it("can go back to delivery with the entered values intact", async () => {
    const user = userEvent.setup();
    await reachPayment(user);

    await user.click(screen.getByRole("button", { name: km.checkout.back }));

    expect(screen.getByLabelText(km.checkout.fields.name)).toHaveValue("សុខ សំណាង");
  });
});

describe("step 3 — review and order", () => {
  async function reachReview(user: User) {
    renderWithCart(<CheckoutFlow />);
    await fillDelivery(user);
    await user.click(next());
    await user.click(
      screen.getByRole("radio", { name: new RegExp(km.checkout.payment.wing) }),
    );
    await user.click(next());
  }

  it("summarises address, payment method and lines", async () => {
    const user = userEvent.setup();
    await reachReview(user);

    expect(screen.getByText(km.checkout.review.deliverTo)).toBeInTheDocument();
    expect(screen.getByText("សុខ សំណាង")).toBeInTheDocument();
    expect(screen.getByText("012345678")).toBeInTheDocument();
    expect(screen.getByText(km.checkout.payment.wing)).toBeInTheDocument();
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
    ).toHaveAttribute("href", "/");
  });
});
