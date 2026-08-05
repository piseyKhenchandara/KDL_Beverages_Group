import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NotFound from "@/app/not-found";
import ProductLoading from "@/app/product/[slug]/loading";
import ShopLoading from "@/app/shop/loading";
import { CartView } from "@/components/cart/CartView";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { AppShell } from "@/components/layout/AppShell";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CategoryCircles } from "@/components/home/CategoryCircles";
import { DealOfTheMonth } from "@/components/home/DealOfTheMonth";
import { HeroBanner } from "@/components/home/HeroBanner";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { PromoBannerPair } from "@/components/home/PromoBannerPair";
import { PromoPanel } from "@/components/home/PromoPanel";
import { ProductBuyPanel } from "@/components/product/ProductBuyPanel";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { bestSellers, productBySlug } from "@/lib/data/products";
import { km } from "@/lib/i18n/km";
import { expectNoAxeViolations } from "../helpers/axe";
import { renderWithCart } from "../helpers/render";

let currentQuery = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(currentQuery),
  usePathname: () => "/",
}));

beforeEach(() => {
  currentQuery = "";
});

const product = productBySlug.get("brocoli-sroh")!;

describe("axe: app shell", () => {
  it("has no violations with the drawer closed", async () => {
    const { container } = render(
      <AppShell>
        <h1>ទំព័រ</h1>
      </AppShell>,
    );
    await expectNoAxeViolations(container);
  });

  it("has no violations with the drawer open", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <AppShell>
        <h1>ទំព័រ</h1>
      </AppShell>,
    );
    await user.click(screen.getByRole("button", { name: km.header.openMenu }));
    await expectNoAxeViolations(container);
  });
});

describe("axe: home sections", () => {
  it("hero", async () => {
    const { container } = render(<HeroBanner />);
    await expectNoAxeViolations(container);
  });

  it("promo banners", async () => {
    const { container } = render(<PromoBannerPair />);
    await expectNoAxeViolations(container);
  });

  it("category circles", async () => {
    const { container } = render(<CategoryCircles />);
    await expectNoAxeViolations(container);
  });

  it("product carousel", async () => {
    const { container } = renderWithCart(
      <ProductCarousel title={km.sections.bestSeller} href="/shop" products={bestSellers()} />,
    );
    await expectNoAxeViolations(container);
  });

  it("promo panel", async () => {
    const { container } = render(
      <PromoPanel
        tone="green"
        title={km.promo.leafyGreensPanelTitle}
        fromCents={69}
        href="/shop"
        image="/banners/herbs/herb1.png"
      />,
    );
    await expectNoAxeViolations(container);
  });

  it("deal of the month", async () => {
    const { container } = render(<DealOfTheMonth product={product} />);
    await expectNoAxeViolations(container);
  });

  it("footer", async () => {
    const { container } = render(<SiteFooter />);
    await expectNoAxeViolations(container);
  });
});

describe("axe: shop", () => {
  it("listing", async () => {
    const { container } = renderWithCart(<ShopBrowser />);
    await expectNoAxeViolations(container);
  });

  it("listing with active filters", async () => {
    currentQuery = "category=fruits&sale=1&rating=4.5";
    const { container } = renderWithCart(<ShopBrowser />);
    await expectNoAxeViolations(container);
  });

  it("empty results", async () => {
    currentQuery = "category=pre-cut-packaged&max=100";
    const { container } = renderWithCart(<ShopBrowser />);
    await expectNoAxeViolations(container);
  });

  it("filter sheet open", async () => {
    const user = userEvent.setup();
    const { container } = renderWithCart(<ShopBrowser />);
    await user.click(screen.getByRole("button", { name: km.shop.filter }));
    await expectNoAxeViolations(container);
  });

  it("sort sheet open", async () => {
    const user = userEvent.setup();
    const { container } = renderWithCart(<ShopBrowser />);
    await user.click(
      screen.getByRole("button", { name: km.shop.sortOptions.popular }),
    );
    await expectNoAxeViolations(container);
  });

  it("loading skeleton", async () => {
    const { container } = render(<ShopLoading />);
    await expectNoAxeViolations(container);
  });
});

describe("axe: product detail", () => {
  it("gallery", async () => {
    const { container } = renderWithCart(<ProductGallery product={product} />);
    await expectNoAxeViolations(container);
  });

  it("buy panel", async () => {
    const { container } = renderWithCart(<ProductBuyPanel product={product} />);
    await expectNoAxeViolations(container);
  });

  it("loading skeleton", async () => {
    const { container } = render(<ProductLoading />);
    await expectNoAxeViolations(container);
  });
});

describe("axe: cart", () => {
  it("populated", async () => {
    const { container } = renderWithCart(<CartView />);
    await expectNoAxeViolations(container);
  });

  it("with an invalid promo code error", async () => {
    const user = userEvent.setup();
    const { container } = renderWithCart(<CartView />);
    await user.type(screen.getByLabelText(km.cart.promoPlaceholder), "WRONG");
    await user.click(screen.getByRole("button", { name: km.cart.promoApply }));
    await expectNoAxeViolations(container);
  });
});

describe("axe: checkout", () => {
  it("delivery step", async () => {
    const { container } = renderWithCart(<CheckoutFlow />);
    await expectNoAxeViolations(container);
  });

  it("delivery step showing validation errors", async () => {
    const user = userEvent.setup();
    const { container } = renderWithCart(<CheckoutFlow />);
    await user.click(
      screen.getByRole("button", { name: new RegExp(km.checkout.next) }),
    );
    await expectNoAxeViolations(container);
  });

  it("payment step", async () => {
    const user = userEvent.setup();
    const { container } = renderWithCart(<CheckoutFlow />);

    await user.type(screen.getByLabelText(km.checkout.fields.name), "សុខ");
    await user.type(screen.getByLabelText(km.checkout.fields.phone), "012345678");
    await user.selectOptions(
      screen.getByLabelText(km.checkout.fields.province),
      "កណ្តាល",
    );
    await user.type(screen.getByLabelText(km.checkout.fields.address), "ផ្លូវ 271");
    await user.click(
      screen.getByRole("button", { name: new RegExp(km.checkout.next) }),
    );

    await expectNoAxeViolations(container);
  });
});

describe("axe: 404", () => {
  it("not found", async () => {
    const { container } = render(<NotFound />);
    await expectNoAxeViolations(container);
  });
});

describe("icon-only controls all have accessible names", () => {
  it("every button in the shell is named", () => {
    render(
      <AppShell>
        <h1>ទំព័រ</h1>
      </AppShell>,
    );
    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveAccessibleName();
    }
  });

  it("every link in the footer is named", () => {
    render(<SiteFooter />);
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveAccessibleName();
    }
  });
});
