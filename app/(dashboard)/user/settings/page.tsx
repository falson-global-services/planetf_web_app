"use client";

import { Card, Chevron, IconTile, LoadFailed, Narrow, Row, Rows, Skeleton } from "@/components/calm/ui";
import { SwitchRow } from "@/components/calm/SwitchRow";
import { EmailDealsSetting } from "@/components/emailDeals/EmailDealsSetting";
import { useLogout } from "@/components/shell/useLogout";
import { useUser } from "@/hooks/auth/useUser";
import { BASE_URL_V3 } from "@/utils/baseUrl";
import { api, errorText } from "@/utils/refills";
import axiosInstance from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { CircleHelp, Code2, KeyRound, LockKeyhole, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const saveTwoStep = async (on: boolean) => {
  const { data } = await axiosInstance.post(`${BASE_URL_V3}/securitySettings`, { twofa: on ? 1 : 0 }, { timeout: 30000, headers: { Authorization: `Bearer ${Cookies.get("token")}` } });
  if (data?.success !== 1) throw new Error(data?.message || "That didn't save. Please try again.");
};

const Settings = () => {
  const router = useRouter();
  const logout = useLogout();
  const { data, isPending, refetch } = useUser();
  const pinOn = data?.user?.pin_enabled == 1;
  const twoStepOn = data?.user?.twofa == 1;

  const pin = useMutation({
    mutationFn: () => api("get", "toggle-pin"),
    onSuccess: async () => {
      const turnedOn = !pinOn;
      await refetch();
      // Everyone starts with 1234, and payments refuse it
      if (turnedOn && data?.user?.pin === "1234") {
        toast("Your PIN is still 1234. Choose your own before you pay.");
        router.push("/user/settings/change-transaction-pin");
      } else toast.success(turnedOn ? "We will ask for your PIN before every payment" : "Payments no longer ask for your PIN");
    },
    onError: (e) => toast.error(errorText(e)),
  });
  const twoStep = useMutation({
    mutationFn: () => saveTwoStep(!twoStepOn),
    onSuccess: async () => {
      await refetch();
      toast.success(twoStepOn ? "Turned off" : "Turned on. We'll email you a code when you log in on a new phone or browser.");
    },
    onError: (e) => toast.error(/network|timeout|status code/i.test(errorText(e)) ? "We couldn't reach PlanetF. Check your connection and try again." : errorText(e)),
  });

  return (
    <Narrow>
      <Card flush>
        {data ? (
          <Rows>
            <SwitchRow title="Ask for my PIN before paying" sub="Keeps your wallet safe" on={pinOn} busy={pin.isPending} onChange={() => pin.mutate()} />
            <SwitchRow title="Code when I log in" sub="Two-step security (2FA)" on={twoStepOn} busy={twoStep.isPending} onChange={() => twoStep.mutate()} />
            <EmailDealsSetting />
          </Rows>
        ) : isPending ? (
          <Skeleton className="my-3 h-28" />
        ) : (
          <LoadFailed what="Your settings" onRetry={() => refetch()} />
        )}
      </Card>
      <Card flush>
        <Rows>
          <Row href="/user/settings/change-password" lead={<IconTile icon={KeyRound} />} title="Change password" end={<Chevron />} />
          <Row href="/user/settings/change-transaction-pin" lead={<IconTile icon={LockKeyhole} />} title="Change transaction PIN" end={<Chevron />} />
          <Row href="/user/settings/reset-transaction-pin" lead={<IconTile icon={CircleHelp} />} title="Forgot transaction PIN" sub="We'll email you a code" end={<Chevron />} />
        </Rows>
      </Card>
      <Card flush>
        <Rows>
          <Row href="/user/documentation" lead={<IconTile icon={Code2} />} title="API Documentation" sub="For resellers" end={<Chevron />} />
          <Row onClick={logout} lead={<IconTile icon={LogOut} />} title="Log out" />
        </Rows>
      </Card>
    </Narrow>
  );
};

export default Settings;
