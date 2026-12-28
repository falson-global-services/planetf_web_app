"use client";

import { ButtonLink, Card, CardHead, KeyValues, LoadFailed, Narrow, Skeleton, Status } from "@/components/calm/ui";
import { Avatar } from "@/components/shell/Avatar";
import { useUser } from "@/hooks/auth/useUser";
import { useReferals } from "@/hooks/queries/useReferals";

const Profile = () => {
  const { data, isPending, refetch } = useUser();
  const { data: friends } = useReferals();
  const me = data?.user;

  if (!me) {
    return <Narrow>{isPending ? <Skeleton className="h-96 !bg-pf-line" /> : <Card><LoadFailed what="Your profile" onRetry={() => refetch()} /></Card>}</Narrow>;
  }
  return (
    <Narrow>
      <Card>
        <div className="flex items-center gap-3.5 pb-3">
          <Avatar name={me.full_name || me.user_name} size={60} />
          <div className="min-w-0">
            <h2 className="text-lg font-semibold [overflow-wrap:anywhere]">{me.full_name || me.user_name}</h2>
            <p className="text-sm text-pf-muted [overflow-wrap:anywhere]">@{me.user_name}</p>
          </div>
        </div>
        <KeyValues
          rows={[
            ["Phone number", me.phoneno],
            ["Email", me.email],
            ["Address", me.address],
            ["Gender", me.gender],
            ["Date of birth", me.dob],
            ["Account type", me.status && <span className="capitalize">{me.status}</span>],
            ["Friends invited", friends?.length.toString()],
          ]}
        />
      </Card>
      <Card>
        <CardHead title="Identity" />
        <KeyValues rows={[["BVN", me.bvn ? <Status key="bvn">Verified</Status> : "Not added"], ["NIN", me.nin ? <Status key="nin">Verified</Status> : "Not added"]]} />
        {(me.add_bvn == 1 || (!me.bvn && !me.nin)) && (
          <ButtonLink look="line" href="/user/kyc" className="mt-2 w-full">
            {me.add_bvn == 1 ? "Add my BVN" : "Finish KYC"}
          </ButtonLink>
        )}
      </Card>
    </Narrow>
  );
};

export default Profile;
