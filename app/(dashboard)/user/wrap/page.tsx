"use client";

import { ButtonLink, Card } from "@/components/calm/ui";
import { WrapStory } from "@/components/wrap/WrapStory";
import { useWrap } from "@/hooks/queries/useWrap";
import { api } from "@/utils/refills";
import { useRouter } from "next/navigation";

const WrapPage = () => {
  const router = useRouter();
  const { data: wrap, isPending } = useWrap(true);
  if (isPending) return <p role="status" className="py-16 text-center text-pf-muted">Building your planet...</p>;
  if (!wrap)
    return (
      <Card className="mx-auto max-w-lg text-center">
        <h2 className="text-lg font-semibold">There is no Wrap for you right now</h2>
        <p className="mb-5 mt-2 text-pf-muted">It comes out at the start of each year, for customers who made five or more orders in the year before.</p>
        <ButtonLink href="/user">Go to the home page</ButtonLink>
      </Card>
    );
  return <WrapStory wrap={wrap} onClose={() => router.push("/user")} onStep={(step) => void api("post", "year-wrap/seen", { step }).catch(() => {})} />;
};

export default WrapPage;
