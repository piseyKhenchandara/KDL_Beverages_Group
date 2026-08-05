import type { Metadata } from "next";
import { ProductBody } from "./ProductBody";
import { products, productBySlug } from "@/lib/data/products";

/** Every product is prerendered — static export cannot resolve slugs at runtime. */
export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = productBySlug.get(slug);
  if (!product) return { title: "Product not found" };
  return { title: product.name.en, description: product.description.en };
}

export default function ProductPage() {
  return <ProductBody />;
}
