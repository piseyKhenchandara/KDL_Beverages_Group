import { render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DealOfTheMonth } from "@/components/home/DealOfTheMonth";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { PromoPanel } from "@/components/home/PromoPanel";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { bestSellers, productBySlug, productsByCategory } from "@/lib/data/products";
import { formatUsd } from "@/lib/format";
import { km } from "@/lib/i18n/km";
import { renderWithCart } from "../helpers/render";

describe("ProductCarousel", () => {
  it("renders one card per product", () => {
    const items = bestSellers();
    renderWithCart(<ProductCarousel title={km.sections.bestSeller} products={items} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(items.length);
  });

  it("renders a heading and an optional view-all link", () => {
    renderWithCart(
      <ProductCarousel
        title={km.sections.leafyGreens}
        href="/shop?category=leafy-greens"
        products={productsByCategory("leafy-greens")}
      />,
    );

    expect(
      screen.getByRole("heading", { name: km.sections.leafyGreens }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ទាំងអស់/ })).toHaveAttribute(
      "href",
      "/shop?category=leafy-greens",
    );
  });

  it("renders nothing when there are no products", () => {
    const { container } = renderWithCart(
      <ProductCarousel title="empty" products={[]} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe("PromoPanel", () => {
  it("shows the title, starting price and shop link", () => {
    render(
      <PromoPanel
        tone="green"
        title={km.promo.leafyGreensPanelTitle}
        fromCents={69}
        href="/shop?category=leafy-greens"
        image="/banners/herbs/herb1.png"
      />,
    );

    expect(
      screen.getByRole("heading", { name: km.promo.leafyGreensPanelTitle }),
    ).toBeInTheDocument();
    expect(screen.getByText(km.promo.startingFrom)).toBeInTheDocument();
    expect(screen.getByText(formatUsd(69))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: new RegExp(km.promo.shopNow) })).toHaveAttribute(
      "href",
      "/shop?category=leafy-greens",
    );
  });
});

describe("DealOfTheMonth", () => {
  const product = productBySlug.get("svay-keo-romiet")!;

  it("renders the featured product", () => {
    render(<DealOfTheMonth product={product} />);
    expect(
      screen.getByRole("heading", { name: product.name }),
    ).toBeInTheDocument();
    expect(screen.getByText(formatUsd(product.priceCents))).toBeInTheDocument();
  });

  it("labels all four countdown units", () => {
    render(<DealOfTheMonth product={product} />);
    for (const label of [
      km.countdown.days,
      km.countdown.hours,
      km.countdown.minutes,
      km.countdown.seconds,
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  it("fills the clock in on the client rather than during prerender", async () => {
    render(<DealOfTheMonth product={product} />);
    // Placeholders avoid a hydration mismatch, then the first client tick lands.
    await waitFor(() => expect(screen.queryByText("--")).not.toBeInTheDocument());
  });

  it("links to the product page", () => {
    render(<DealOfTheMonth product={product} />);
    expect(
      screen.getByRole("link", { name: new RegExp(km.promo.shopNow) }),
    ).toHaveAttribute("href", `/product/${product.slug}`);
  });
});

describe("SiteFooter", () => {
  it("renders the brand blurb, phone and copyright", () => {
    render(<SiteFooter />);
    expect(screen.getByText(km.footer.aboutBody)).toBeInTheDocument();
    expect(screen.getByText(km.header.phone)).toBeInTheDocument();
    expect(screen.getByText(km.footer.copyright)).toBeInTheDocument();
  });

  it("groups links into labelled navigation regions", () => {
    render(<SiteFooter />);
    const company = screen.getByRole("navigation", { name: km.footer.company });
    expect(
      within(company).getByRole("link", { name: km.footer.links.aboutUs }),
    ).toBeInTheDocument();

    const help = screen.getByRole("navigation", { name: km.footer.help });
    expect(
      within(help).getByRole("link", { name: km.footer.links.faq }),
    ).toBeInTheDocument();
  });

  it("lists payment methods with readable names", () => {
    render(<SiteFooter />);
    for (const label of ["ABA", "Wing", "Visa", "Mastercard", "COD"]) {
      expect(screen.getByAltText(label)).toBeInTheDocument();
    }
  });
});
