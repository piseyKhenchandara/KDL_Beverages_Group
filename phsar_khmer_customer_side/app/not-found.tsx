import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "រកមិនឃើញទំព័រ" };

export default function NotFound() {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <p className="text-6xl font-bold leading-none text-mint-deep">404</p>
      <Image
        src="/placeholders/empty-cart.svg"
        alt=""
        width={400}
        height={340}
        className="mt-2 w-36 opacity-60"
      />
      <h1 className="mt-4 text-xl font-bold">Page not found</h1>
      <p className="mt-2 max-w-[16rem] text-sm text-ink-soft">
        The page you are looking for does not exist.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/shop" variant="outline">
          Continue shopping
        </ButtonLink>
      </div>
    </div>
  );
}
