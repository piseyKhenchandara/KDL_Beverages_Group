import { Skeleton } from "@/components/ui/Skeleton";

export default function ProductLoading() {
  return (
    <div>
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="px-4 pt-4">
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="mt-2 h-4 w-32" />
        <Skeleton className="mt-4 h-8 w-24" />
        <div className="mt-4 flex gap-2">
          <Skeleton className="h-11 w-24 rounded-pill" />
          <Skeleton className="h-11 w-28 rounded-pill" />
        </div>
        <Skeleton className="mt-5 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-11/12" />
        <Skeleton className="mt-2 h-4 w-3/4" />
      </div>
    </div>
  );
}
