import { render, screen, waitFor, within } from "../helpers/render";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/layout/AppShell";
import { categories } from "@/lib/data/categories";
import { productsByCategory } from "@/lib/data/products";
import { km } from "@/lib/i18n/km";

const push = vi.fn();
let pathname = "/";

vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push, replace: vi.fn(), back: vi.fn() }),
}));

beforeEach(() => {
  push.mockClear();
  pathname = "/";
});

function renderShell(at = "/") {
  pathname = at;
  return render(
    <AppShell>
      <p>ខ្លឹមសារទំព័រ</p>
    </AppShell>,
  );
}

const tabBar = () => screen.getByRole("navigation", { name: km.nav.menu });

describe("AppShell structure", () => {
  it("renders the announcement bar, header, page content and tab bar", () => {
    renderShell();

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("ខ្លឹមសារទំព័រ");
    expect(tabBar()).toBeInTheDocument();
    expect(screen.getByText(km.promo.organicFoodsOrange)).toBeInTheDocument();
  });

  it("exposes a search landmark with a labelled field", () => {
    renderShell();

    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(screen.getByLabelText(km.nav.search)).toBeInTheDocument();
  });

  it("shows the seeded cart count on the cart tab", () => {
    renderShell();
    // The mock cart starts with 4 units so the badge is demonstrable.
    expect(within(tabBar()).getByText("4")).toBeInTheDocument();
  });
});

describe("search", () => {
  it("navigates to the shop with a query when submitted", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.type(screen.getByLabelText(km.nav.search), "ស្វាយ{Enter}");

    expect(push).toHaveBeenCalledWith(`/shop?q=${encodeURIComponent("ស្វាយ")}`);
  });

  it("navigates to the plain shop page when the query is blank", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.type(screen.getByLabelText(km.nav.search), "   {Enter}");

    expect(push).toHaveBeenCalledWith("/shop");
  });
});

describe("bottom tab bar", () => {
  it("renders four tabs", () => {
    renderShell();
    expect(within(tabBar()).getAllByRole("listitem")).toHaveLength(4);
  });

  it("marks the home tab current on the home route", () => {
    renderShell("/");
    expect(within(tabBar()).getByRole("link", { name: km.nav.home })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("does not mark home current on other routes", () => {
    renderShell("/shop");
    expect(
      within(tabBar()).getByRole("link", { name: km.nav.home }),
    ).not.toHaveAttribute("aria-current");
  });

  it("marks the shop tab current on a product page", () => {
    renderShell("/product/karot-organic");
    expect(within(tabBar()).getByRole("link", { name: km.nav.shop })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("hides the header and tab bar during checkout", () => {
    renderShell("/checkout");
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: km.nav.menu }),
    ).not.toBeInTheDocument();
  });

  it("uses a button, not a link, for the categories tab", () => {
    renderShell();
    expect(
      within(tabBar()).getByRole("button", { name: km.nav.categories }),
    ).toBeInTheDocument();
  });
});

describe("category drawer", () => {
  it("is closed initially", () => {
    renderShell();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens from the header hamburger", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: km.header.openMenu }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleName(km.nav.browseAll);
  });

  it("opens from the categories tab", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(
      within(tabBar()).getByRole("button", { name: km.nav.categories }),
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("lists every category with its product count and a filter link", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: km.header.openMenu }));
    const dialog = screen.getByRole("dialog");

    for (const category of categories) {
      const link = within(dialog).getByRole("link", {
        name: new RegExp(category.name.km),
      });
      expect(link).toHaveAttribute("href", `/shop?category=${category.slug}`);
      expect(link).toHaveTextContent(
        String(productsByCategory(category.slug).length),
      );
    }
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: km.header.openMenu }));
    await user.keyboard("{Escape}");

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("closes when the backdrop is clicked", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: km.header.openMenu }));
    await user.click(screen.getByTestId("drawer-backdrop"));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("closes when a destination is chosen, so the new page is visible", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: km.header.openMenu }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("link", { name: km.shop.title }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });
});
