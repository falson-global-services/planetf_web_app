import { Narrow, Skeleton } from "@/components/calm/ui";

export default function Loading() {
  return (
    <Narrow>
      <p role="status" className="sr-only">
        Loading
      </p>
      <Skeleton className="h-40 !bg-pf-line" />
      <Skeleton className="h-64 !bg-pf-line" />
    </Narrow>
  );
}
