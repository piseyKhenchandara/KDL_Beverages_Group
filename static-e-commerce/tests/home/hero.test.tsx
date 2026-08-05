import { render, screen, within } from "../helpers/render";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CategoryCircles } from "@/components/home/CategoryCircles";
import { HeroBanner } from "@/components/home/HeroBanner";
import { PromoBannerPair } from "@/components/home/PromoBannerPair";
import { promoBanners } from "@/lib/data/banners";
import { categories } from "@/lib/data/categories";
import { km } from "@/lib/i18n/km";

describe("HeroBanner", () => {
  it("renders the two-line headline as the page heading", () => {
    render(<HeroBanner />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent(km.hero.titleLine1);
    expect(heading).toHaveTextContent(km.hero.titleLine2);
  });

  it("shows the subtitle and the mock-only disclaimer", () => {
    render(<HeroBanner />);
    expect(screen.getByText(km.hero.subtitle)).toBeInTheDocument();
    expect(screen.getByText(km.hero.subscribeNote)).toBeInTheDocument();
  });

  it("exposes a labelled email field", () => {
    render(<HeroBanner />);
    const field = screen.getByLabelText(km.hero.emailPlaceholder);
    expect(field).toHaveAttribute("type", "email");
    expect(field).toBeRequired();
  });

  it("acknowledges a submitted address instead of silently doing nothing", async () => {
    const user = userEvent.setup();
    render(<HeroBanner />);

    await user.type(
      screen.getByLabelText(km.hero.emailPlaceholder),
      "sok@example.com{Enter}",
    );

    expect(screen.getByText(km.hero.subscribeThanks)).toBeInTheDocument();
    expect(
      screen.queryByLabelText(km.hero.emailPlaceholder),
    ).not.toBeInTheDocument();
  });

  it("can return to the form after subscribing", async () => {
    const user = userEvent.setup();
    render(<HeroBanner />);

    await user.type(
      screen.getByLabelText(km.hero.emailPlaceholder),
      "sok@example.com{Enter}",
    );
    await user.click(screen.getByRole("button", { name: km.hero.subscribeAgain }));

    const field = screen.getByLabelText(km.hero.emailPlaceholder);
    expect(field).toBeInTheDocument();
    // The previous address is cleared.
    expect(field).toHaveValue("");
  });

  it("does not acknowledge a whitespace-only address", async () => {
    const user = userEvent.setup();
    render(<HeroBanner />);

    const field = screen.getByLabelText(km.hero.emailPlaceholder);
    await user.type(field, "   ");
    // Submit directly: the browser's own `required`/type=email validation is not
    // implemented in jsdom, so this checks our own guard.
    field.closest("form")!.requestSubmit();

    expect(screen.queryByText(km.hero.subscribeThanks)).not.toBeInTheDocument();
  });

  it("marks decorative artwork as decorative", () => {
    render(<HeroBanner />);
    const images = screen.getAllByRole("presentation", { hidden: true });
    expect(images.length).toBeGreaterThan(0);
  });
});

describe("PromoBannerPair", () => {
  const banners = promoBanners("km");

  it("renders every banner with its label, title and call to action", () => {
    render(<PromoBannerPair />);

    for (const banner of banners) {
      expect(screen.getByText(banner.title)).toBeInTheDocument();
    }
    expect(screen.getAllByText(km.promo.shopNow)).toHaveLength(
      banners.length,
    );
  });

  it("links each banner to its destination", () => {
    render(<PromoBannerPair />);

    for (const banner of banners) {
      const link = screen.getByRole("link", { name: new RegExp(banner.title) });
      expect(link).toHaveAttribute("href", banner.href);
    }
  });

  it("renders one dot per banner, with the first marked current", () => {
    render(<PromoBannerPair />);

    const dots = screen
      .getAllByRole("button")
      .filter((b) => banners.some((banner) => banner.title === b.getAttribute("aria-label")));

    expect(dots).toHaveLength(banners.length);
    expect(dots[0]).toHaveAttribute("aria-current", "true");
    expect(dots[1]).not.toHaveAttribute("aria-current");
  });

  it("names the region for assistive tech", () => {
    render(<PromoBannerPair />);
    expect(
      screen.getByRole("region", { name: km.promo.blackFridayLabel }),
    ).toBeInTheDocument();
  });
});

describe("CategoryCircles", () => {
  it("renders a shortcut per category, linking to a filtered shop", () => {
    render(<CategoryCircles />);

    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(categories.length);

    for (const category of categories) {
      expect(
        within(list).getByRole("link", { name: category.name.km }),
      ).toHaveAttribute("href", `/shop?category=${category.slug}`);
    }
  });

  it("has a heading and a view-all link", () => {
    render(<CategoryCircles />);
    expect(
      screen.getByRole("heading", { name: km.sections.shopByCategory }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ទាំងអស់/ })).toHaveAttribute(
      "href",
      "/shop",
    );
  });
});
