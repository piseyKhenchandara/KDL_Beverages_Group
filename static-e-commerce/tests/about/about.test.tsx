import { render, screen } from "../helpers/render";
import { describe, expect, it } from "vitest";
import AboutPage from "@/app/about/page";
import { km } from "@/lib/i18n/km";

describe("AboutPage", () => {
  it("renders the hero banner, logo, and title", () => {
    render(<AboutPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: km.about.heroTitle }),
    ).toBeInTheDocument();
    expect(screen.getByText(km.about.heroTag)).toBeInTheDocument();
    expect(screen.getByAltText("KDL Beverages Group Logo")).toBeInTheDocument();
  });

  it("renders the 10+ years Chip Mong dealership section", () => {
    render(<AboutPage />);

    expect(screen.getByText(km.about.dealership.badge)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: km.about.dealership.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(km.about.dealership.bullet1)).toBeInTheDocument();
  });

  it("renders the Cambodian farmer sourcing section", () => {
    render(<AboutPage />);

    expect(screen.getByText(km.about.farmerSourcing.badge)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: km.about.farmerSourcing.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(km.about.farmerSourcing.bullet1)).toBeInTheDocument();
  });

  it("renders contact hotlines and telegram ordering options", () => {
    render(<AboutPage />);

    expect(
      screen.getByRole("heading", { level: 2, name: km.about.contact.title }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(km.about.contact.phone).length).toBeGreaterThan(0);
    expect(screen.getByText(km.about.contact.secondaryPhone)).toBeInTheDocument();
  });
});
