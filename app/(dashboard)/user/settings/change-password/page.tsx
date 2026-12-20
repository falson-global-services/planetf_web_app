"use client";

import { PasswordField } from "@/components/calm/PasswordField";
import { Button, Card, Narrow, Note } from "@/components/calm/ui";
import { useUser } from "@/hooks/auth/useUser";
import { changePassword } from "@/mutation/changePassword";
import { errorText } from "@/utils/refills";
import { useMutation } from "@tanstack/react-query";
import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

const ChangePassword = () => {
  const router = useRouter();
  const { data: user } = useUser();
  const [old, setOld] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [tried, setTried] = useState(false);
  const save = useMutation({
    mutationFn: () => changePassword({ o_password: old, n_password: next, confirmPassword: again, email: user?.user?.email ?? "" }),
    onSuccess: () => {
      toast.success("Password changed. Log in with your new one.");
      router.push("/login");
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (old && next.length >= 8 && again === next) save.mutate();
  };

  return (
    <Narrow className="!max-w-[560px]">
      <Card>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <PasswordField label="Current password" autoComplete="current-password" value={old} onChange={(e) => setOld(e.target.value)} error={tried && !old ? "Enter the password you use now" : undefined} />
          <PasswordField label="New password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} hint="At least 8 characters" error={tried && next.length < 8 ? "Use at least 8 characters" : undefined} />
          <PasswordField label="Type the new password again" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} error={tried && again !== next ? "The two passwords are not the same" : undefined} />
          {save.isError && (
            <Note icon={CircleAlert} tone="bad">
              {errorText(save.error) || "That didn't save. Please try again."}
            </Note>
          )}
          <Button type="submit" busy={save.isPending} disabled={!user}>
            Save password
          </Button>
        </form>
      </Card>
    </Narrow>
  );
};

export default ChangePassword;
