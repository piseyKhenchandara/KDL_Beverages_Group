import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { categoryName } from "@/lib/data/categories";
import { products, productsByCategory } from "@/lib/data/products";
import { km } from "@/lib/i18n/km";
import { renderWithCart } from "../helpers/render";

const push = vi.fn();
let currentQuery = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn(), back: vi.fn() }),
  // Mirrors Next's ReadonlyURLSearchParams closely enough for the component.
  useSearchParams: () => new URLSearchParams(currentQuery),
  usePathname: () => "/shop",
}));

beforeEach(() => {
  push.mockClear();
  currentQuery = "";
});

/** Renders at a given query string, as if the URL already had those filters. */
function renderAt(query = "") {
  currentQuery = query;
  return renderWithCart(<ShopBrowser />);
}

const grid = () => screen.getByRole("list");
const cardCount = () => within(grid()).getAllByRole("listitem").length;

describe("result listing", () => {
  it("lists the whole catalogue with no filters", () => {
    renderAt();
    expect(cardCount()).toBe(products.length);
    expect(
      screen.getByText(km.shop.resultCount(products.length)),
    ).toBeInTheDocument();
  });

  it("applies a category from the URL", () => {
    renderAt("category=fruits");
    const expected = productsByCategory("fruits").length;
    expect(cardCount()).toBe(expected);
    expect(screen.getByText(km.shop.resultCount(expected))).toBeInTheDocument();
  });

  it("applies a search query from the URL", () => {
    renderAt("q=ស្វាយ");
    expect(cardCount()).toBeGreaterThan(0);
    expect(cardCount()).toBeLessThan(products.length);
  });

  it("shows the empty state when nothing matches", () => {
    renderAt("category=pre-cut-packaged&max=100");
    expect(screen.getByText(km.shop.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(km.shop.emptyBody)).toBeInTheDocument();
    expect(screen.getByText(km.shop.resultCount(0))).toBeInTheDocument();
  });

  it("labels the sort button with the current sort", () => {
    renderAt("sort=priceAsc");
    expect(
      screen.getByRole("button", { name: km.shop.sortOptions.priceAsc }),
    ).toBeInTheDocument();
  });
});

describe("active filter chips", () => {
  it("shows no chips when nothing is narrowed", () => {
    renderAt();
    expect(
      screen.queryByRole("button", { name: km.shop.clearAll }),
    ).not.toBeInTheDocument();
  });

  it("shows a chip per active filter", () => {
    renderAt("category=fruits&sale=1&rating=4.5");

    // Asserted via each chip's remove button: the plain label text also appears
    // on the product cards, which render their category name.
    expect(
      screen.getByRole("button", {
        name: km.shop.removeFilter(categoryName("fruits")),
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: km.shop.removeFilter(km.product.saleBadge),
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: km.shop.removeFilter(km.shop.ratingAndUp(4.5)),
      }),
    ).toBeInTheDocument();
  });

  it("removing one chip drops just that filter from the URL", async () => {
    const user = userEvent.setup();
    renderAt("category=fruits&sale=1");

    await user.click(
      screen.getByRole("button", {
        name: km.shop.removeFilter(categoryName("fruits")),
      }),
    );

    expect(push).toHaveBeenCalledWith("/shop?sale=1", { scroll: false });
  });

  it("clear-all removes every filter but keeps the sort", async () => {
    const user = userEvent.setup();
    renderAt("category=fruits&sale=1&sort=newest");

    await user.click(screen.getByRole("button", { name: km.shop.clearAll }));

    expect(push).toHaveBeenCalledWith("/shop?sort=newest", { scroll: false });
  });

  it("offers a clear-all from the empty state too", async () => {
    const user = userEvent.setup();
    renderAt("category=pre-cut-packaged&max=100");

    const buttons = screen.getAllByRole("button", { name: km.shop.clearAll });
    await user.click(buttons[buttons.length - 1]);

    expect(push).toHaveBeenCalledWith("/shop", { scroll: false });
  });
});

describe("sort sheet", () => {
  it("opens, marks the current option, and applies a new one", async () => {
    const user = userEvent.setup();
    renderAt();

    await user.click(screen.getByRole("button", { name: km.shop.sortOptions.popular }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAccessibleName(km.shop.sortTitle);
    expect(
      within(dialog).getByRole("button", { name: km.shop.sortOptions.popular }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(
      within(dialog).getByRole("button", { name: km.shop.sortOptions.priceDesc }),
    );

    expect(push).toHaveBeenCalledWith("/shop?sort=priceDesc", { scroll: false });
  });
});

describe("filter sheet", () => {
  it("opens with the current filters preselected", async () => {
    const user = userEvent.setup();
    renderAt("category=fruits&stock=1");

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    const dialog = screen.getByRole("dialog");

    expect(within(dialog).getByRole("checkbox", { name: categoryName("fruits") }))
      .toBeChecked();
    expect(within(dialog).getByRole("checkbox", { name: km.shop.inStockOnly }))
      .toBeChecked();
  });

  it("only commits on apply, not while editing", async () => {
    const user = userEvent.setup();
    renderAt();

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    const dialog = screen.getByRole("dialog");

    await user.click(
      within(dialog).getByRole("checkbox", { name: categoryName("leafy-greens") }),
    );
    expect(push).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole("button", { name: km.shop.apply }));
    expect(push).toHaveBeenCalledWith("/shop?category=leafy-greens", {
      scroll: false,
    });
  });

  it("supports selecting several categories at once", async () => {
    const user = userEvent.setup();
    renderAt();

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    const dialog = screen.getByRole("dialog");

    await user.click(
      within(dialog).getByRole("checkbox", { name: categoryName("leafy-greens") }),
    );
    await user.click(
      within(dialog).getByRole("checkbox", { name: categoryName("fruits") }),
    );
    await user.click(within(dialog).getByRole("button", { name: km.shop.apply }));

    expect(push).toHaveBeenCalledWith("/shop?category=leafy-greens,fruits", {
      scroll: false,
    });
  });

  it("applies the sale-only toggle", async () => {
    const user = userEvent.setup();
    renderAt();

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    const dialog = screen.getByRole("dialog");
    await user.click(
      within(dialog).getByRole("checkbox", { name: km.shop.onSaleOnly }),
    );
    await user.click(within(dialog).getByRole("button", { name: km.shop.apply }));

    expect(push).toHaveBeenCalledWith("/shop?sale=1", { scroll: false });
  });

  it("applies a minimum rating", async () => {
    const user = userEvent.setup();
    renderAt();

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    const dialog = screen.getByRole("dialog");
    await user.click(
      within(dialog).getByRole("radio", { name: new RegExp(km.shop.ratingAndUp(4.5)) }),
    );
    await user.click(within(dialog).getByRole("button", { name: km.shop.apply }));

    expect(push).toHaveBeenCalledWith("/shop?rating=4.5", { scroll: false });
  });

  it("clear-all inside the sheet resets the draft without closing", async () => {
    const user = userEvent.setup();
    renderAt("category=fruits");

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    const dialog = screen.getByRole("dialog");

    await user.click(within(dialog).getByRole("button", { name: km.shop.clearAll }));

    expect(
      within(dialog).getByRole("checkbox", { name: categoryName("fruits") }),
    ).not.toBeChecked();
    expect(push).not.toHaveBeenCalled();
  });

  it("closes on Escape without applying", async () => {
    const user = userEvent.setup();
    renderAt();

    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    await user.click(
      within(screen.getByRole("dialog")).getByRole("checkbox", {
        name: categoryName("fruits"),
      }),
    );
    await user.keyboard("{Escape}");

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(push).not.toHaveBeenCalled();
  });
});
