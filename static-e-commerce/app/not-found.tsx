import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { km } from "@/lib/i18n/km";

export const metadata: Metadata = { title: km.notFound.title };

export default function NotFound() {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <p className="text-6xl font-bold leading-none text-mint-deep">
        {km.notFound.code}
      </p>
      <Image
        src="/placeholders/empty-cart.svg"
        alt=""
        width={400}
        height={340}
        className="mt-2 w-36 opacity-60"
      />
      <h1 className="mt-4 text-xl font-bold">{km.notFound.title}</h1>
      <p className="mt-2 max-w-[16rem] text-sm text-ink-soft">
        {km.notFound.body}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href="/">{km.notFound.action}</ButtonLink>
        <ButtonLink href="/shop" variant="outline">
          {km.cart.continueShopping}
        </ButtonLink>
      </div>
    </div>
  );
}
