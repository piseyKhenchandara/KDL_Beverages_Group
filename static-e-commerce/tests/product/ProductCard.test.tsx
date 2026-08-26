import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ProductCard } from "@/components/product/ProductCard";
import { useCart } from "@/lib/cart-context";
import { categoryName } from "@/lib/data/categories";
import { productBySlug } from "@/lib/data/products";
import { discountPercent, formatUsd } from "@/lib/format";
import { km } from "@/lib/i18n/km";
import { renderWithCart } from "../helpers/render";

const onSale = productBySlug.get("brocoli-sroh")!; // 299 from 399
const plain = productBySlug.get("spey-ktob")!; // no discount
const isNew = productBySlug.get("svay-keo-romiet")!;
const soldOut = productBySlug.get("trasork-sroh")!; // inStock: false

describe("ProductCard", () => {
  it("links to the product page", () => {
    renderWithCart(<ProductCard product={plain} />);
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      `/product/${plain.slug}`,
    );
  });

  it("shows the name, category and price", () => {
    renderWithCart(<ProductCard product={plain} />);
    expect(screen.getByRole("heading", { name: plain.name.km })).toBeInTheDocument();
    expect(screen.getByText(categoryName(plain.category, "km"))).toBeInTheDocument();
    expect(screen.getByText(formatUsd(plain.priceCents))).toBeInTheDocument();
  });

  it("shows a discount badge and the struck-through original when on sale", () => {
    renderWithCart(<ProductCard product={onSale} />);
    const percent = discountPercent(onSale.priceCents, onSale.originalPriceCents);
    expect(screen.getByText(`-${percent}%`)).toBeInTheDocument();
    expect(document.querySelector("s")).toHaveTextContent(
      formatUsd(onSale.originalPriceCents!),
    );
  });

  it("shows no discount badge when the product is not on sale", () => {
    renderWithCart(<ProductCard product={plain} />);
    expect(screen.queryByText(/^-\d+%$/)).not.toBeInTheDocument();
    expect(document.querySelector("s")).toBeNull();
  });

  it("flags new products", () => {
    renderWithCart(<ProductCard product={isNew} />);
    expect(screen.getByText(km.product.newBadge)).toBeInTheDocument();
  });

  it("marks out-of-stock products and withholds quick-add", () => {
    renderWithCart(<ProductCard product={soldOut} />);
    expect(screen.getByText(km.product.outOfStock)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("exposes an accessible rating", () => {
    renderWithCart(<ProductCard product={plain} />);
    expect(screen.getByRole("img", { name: `${plain.rating.toFixed(1)} / 5` }))
      .toBeInTheDocument();
  });

  it("names the quick-add control with the product it adds", () => {
    renderWithCart(<ProductCard product={plain} />);
    expect(
      screen.getByRole("button", {
        name: `${km.product.addToCart}: ${plain.name.km}`,
      }),
    ).toBeInTheDocument();
  });

  it("adds the product to the cart and confirms", async () => {
    const user = userEvent.setup();

    // A tiny consumer proves the click reaches the cart, rather than asserting
    // on a class name that moves whenever the palette changes.
    function CountReadout() {
      const { itemCount } = useCart();
      return <output aria-label="count">{itemCount}</output>;
    }

    renderWithCart(
      <>
        <ProductCard product={plain} />
        <CountReadout />
      </>,
    );

    const before = Number(screen.getByLabelText("count").textContent);
    await user.click(
      screen.getByRole("button", {
        name: `${km.product.addToCart}: ${plain.name.km}`,
      }),
    );

    expect(Number(screen.getByLabelText("count").textContent)).toBe(before + 1);
    expect(
      screen.getByRole("button", {
        name: `${km.product.addedToCart}: ${plain.name.km}`,
      }),
    ).toBeInTheDocument();
  });

  it("does not nest the quick-add button inside the product link", () => {
    renderWithCart(<ProductCard product={plain} />);
    const link = screen.getByRole("link");
    const button = screen.getByRole("button");
    expect(link.contains(button)).toBe(false);
  });
});
