import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import ProductPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/product/[slug]/page";
import { Accordion } from "@/components/product/Accordion";
import { ProductBuyPanel } from "@/components/product/ProductBuyPanel";
import { ProductGallery } from "@/components/product/ProductGallery";
import { productBySlug, products } from "@/lib/data/products";
import { formatUsd } from "@/lib/format";
import { km } from "@/lib/i18n/km";
import { renderWithCart } from "../helpers/render";

const multiVariant = productBySlug.get("brocoli-sroh")!; // 3 variants, on sale
const soldOut = productBySlug.get("trasork-sroh")!;
const singleImage = productBySlug.get("milk-not-real") ?? productBySlug.get("tuk-dohko-sroh")!;

describe("static generation", () => {
  it("prerenders every product slug", () => {
    const params = generateStaticParams();
    expect(params).toHaveLength(products.length);
    expect(params.map((p) => p.slug).sort()).toEqual(
      products.map((p) => p.slug).sort(),
    );
  });

  it("titles the page with the product name", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: multiVariant.slug }),
      searchParams: Promise.resolve({}),
    });
    expect(metadata.title).toBe(multiVariant.name);
    expect(metadata.description).toBe(multiVariant.description);
  });

  it("falls back to a not-found title for an unknown slug", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "nope" }),
      searchParams: Promise.resolve({}),
    });
    expect(metadata.title).toBe(km.product.notFoundTitle);
  });

  it("raises not-found for an unknown slug", async () => {
    // `notFound()` throws a special digest that Next catches upstream.
    await expect(
      ProductPage({
        params: Promise.resolve({ slug: "nope" }),
        searchParams: Promise.resolve({}),
      }),
    ).rejects.toThrow();
  });
});

describe("ProductGallery", () => {
  it("names the region and renders each image", () => {
    renderWithCart(<ProductGallery product={multiVariant} />);
    const region = screen.getByRole("region", { name: km.product.gallery });
    // Thumbnails carry alt="" and are therefore presentational, so only the
    // main images are exposed as images.
    expect(within(region).getAllByRole("img")).toHaveLength(
      multiVariant.images.length,
    );
  });

  it("gives the first image the product name as alt text", () => {
    renderWithCart(<ProductGallery product={multiVariant} />);
    expect(screen.getByAltText(multiVariant.name)).toBeInTheDocument();
  });

  it("marks the first thumbnail as current", () => {
    renderWithCart(<ProductGallery product={multiVariant} />);
    expect(
      screen.getByRole("button", { name: km.product.goToImage(1) }),
    ).toHaveAttribute("aria-current", "true");
    expect(
      screen.getByRole("button", { name: km.product.goToImage(2) }),
    ).not.toHaveAttribute("aria-current");
  });

  it("omits thumbnails for a single-image product", () => {
    renderWithCart(<ProductGallery product={singleImage} />);
    expect(
      screen.queryByRole("button", { name: km.product.goToImage(1) }),
    ).not.toBeInTheDocument();
  });

  it("shows the discount badge", () => {
    renderWithCart(<ProductGallery product={multiVariant} />);
    expect(screen.getByText("-25%")).toBeInTheDocument();
  });

  it("flags out-of-stock products", () => {
    renderWithCart(<ProductGallery product={soldOut} />);
    expect(screen.getByText(km.product.outOfStock)).toBeInTheDocument();
  });
});

describe("Accordion", () => {
  it("starts closed and hides its content", () => {
    renderWithCart(<Accordion title="ចំណងជើង">ខ្លឹមសារ</Accordion>);
    const trigger = screen.getByRole("button", { name: "ចំណងជើង" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("ខ្លឹមសារ")).not.toBeVisible();
  });

  it("can start open", () => {
    renderWithCart(
      <Accordion title="ចំណងជើង" defaultOpen>
        ខ្លឹមសារ
      </Accordion>,
    );
    expect(screen.getByText("ខ្លឹមសារ")).toBeVisible();
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();
    renderWithCart(<Accordion title="ចំណងជើង">ខ្លឹមសារ</Accordion>);

    const trigger = screen.getByRole("button", { name: "ចំណងជើង" });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("ខ្លឹមសារ")).toBeVisible();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});

describe("ProductBuyPanel", () => {
  const variants = multiVariant.variants;

  it("shows the first variant's price by default", () => {
    renderWithCart(<ProductBuyPanel product={multiVariant} />);
    expect(
      screen.getAllByText(formatUsd(variants[0].priceCents)).length,
    ).toBeGreaterThan(0);
  });

  it("marks the selected variant and switches price on choice", async () => {
    const user = userEvent.setup();
    renderWithCart(<ProductBuyPanel product={multiVariant} />);

    const first = screen.getByRole("button", { name: variants[0].label });
    const second = screen.getByRole("button", { name: variants[1].label });
    expect(first).toHaveAttribute("aria-pressed", "true");

    await user.click(second);
    expect(second).toHaveAttribute("aria-pressed", "true");
    expect(first).toHaveAttribute("aria-pressed", "false");
    expect(
      screen.getAllByText(formatUsd(variants[1].priceCents)).length,
    ).toBeGreaterThan(0);
  });

  it("multiplies the sticky-bar total by the quantity", async () => {
    const user = userEvent.setup();
    renderWithCart(<ProductBuyPanel product={multiVariant} />);

    await user.click(screen.getByRole("button", { name: km.product.increase }));
    expect(
      screen.getByText(formatUsd(variants[0].priceCents * 2)),
    ).toBeInTheDocument();
  });

  it("reports stock status", () => {
    const { unmount } = renderWithCart(<ProductBuyPanel product={multiVariant} />);
    expect(screen.getByText(km.product.inStock)).toBeInTheDocument();
    unmount();

    renderWithCart(<ProductBuyPanel product={soldOut} />);
    // Appears twice for a sold-out product: the status label and the button.
    expect(screen.getAllByText(km.product.outOfStock)).toHaveLength(2);
  });

  it("disables add-to-cart when out of stock", () => {
    renderWithCart(<ProductBuyPanel product={soldOut} />);
    expect(
      screen.getByRole("button", { name: new RegExp(km.product.outOfStock) }),
    ).toBeDisabled();
  });

  it("confirms after adding and offers a link to the cart", async () => {
    const user = userEvent.setup();
    renderWithCart(<ProductBuyPanel product={multiVariant} />);

    await user.click(
      screen.getByRole("button", { name: new RegExp(km.product.addToCart) }),
    );

    expect(screen.getByText(km.product.addedToCart)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: km.product.viewCart })).toHaveAttribute(
      "href",
      "/cart",
    );
  });

  it("resets the confirmation when a different variant is picked", async () => {
    const user = userEvent.setup();
    renderWithCart(<ProductBuyPanel product={multiVariant} />);

    await user.click(
      screen.getByRole("button", { name: new RegExp(km.product.addToCart) }),
    );
    expect(screen.getByText(km.product.addedToCart)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: variants[1].label }));
    expect(screen.queryByText(km.product.addedToCart)).not.toBeInTheDocument();
  });
});
