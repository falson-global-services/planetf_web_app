"use client";

import { Avatar } from "@/components/shell/Avatar";
import { LoadFailed, Row, Rows, Skeleton } from "@/components/calm/ui";
import { useReferals } from "@/hooks/queries/useReferals";
import { format } from "date-fns";

const joined = (value?: string) => {
  const date = new Date(value ?? "");
  return isNaN(date.getTime()) ? undefined : `Joined ${format(date, "d MMM yyyy")}`;
};

/** People who signed up with this customer's code. */
export const Friends = ({ limit }: { limit?: number }) => {
  const { data, isError, refetch } = useReferals();
  if (isError) return <LoadFailed what="Your friends" onRetry={() => refetch()} />;
  if (!data) return <Skeleton className="my-3 h-14" />;
  if (!data.length) return <p className="py-3 text-pf-muted">Nobody yet. Friends who join with your link will show here.</p>;
  return (
    <Rows>
      {(data as unknown as { id: number; user_name: string; reg_date?: string }[]).slice(0, limit).map((f) => (
        <Row key={f.id} lead={<Avatar name={f.user_name} />} title={f.user_name} sub={joined(f.reg_date)} />
      ))}
    </Rows>
  );
};
