import { ProductCardSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function ShopLoading() {
  return (
    <div className="px-4 pt-4">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-3 w-16" />
      </div>
      <div className="mt-3 flex gap-2">
        <Skeleton className="h-10 flex-1 rounded-pill" />
        <Skeleton className="h-10 flex-1 rounded-pill" />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
