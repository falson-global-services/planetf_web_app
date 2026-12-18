"use client";

import { PasswordField } from "@/components/calm/PasswordField";
import { Button, Card, digits, Narrow, Note } from "@/components/calm/ui";
import { changePin } from "@/mutation/changePin";
import { errorText } from "@/utils/refills";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

const ChangePin = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [old, setOld] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [tried, setTried] = useState(false);
  const problem = next.length !== 4 ? "Your new PIN must be 4 digits" : next === "1234" ? "1234 is too easy to guess. Choose another one." : "";
  const save = useMutation({
    mutationFn: () => changePin({ o_pin: old, n_pin: next, confirmPin: again }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      toast.success("PIN changed. Use the new one for your next payment.");
      router.push("/user/settings");
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (old.length === 4 && !problem && again === next) save.mutate();
  };

  return (
    <Narrow className="!max-w-[560px]">
      <Card>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <PasswordField label="Current PIN" inputMode="numeric" autoComplete="off" value={old} onChange={(e) => setOld(digits(e.target.value, 4))} hint="If you never changed it, it is 1234" error={tried && old.length !== 4 ? "Enter your 4-digit PIN" : undefined} />
          <PasswordField label="New 4-digit PIN" inputMode="numeric" autoComplete="off" value={next} onChange={(e) => setNext(digits(e.target.value, 4))} error={tried && problem ? problem : undefined} />
          <PasswordField label="Type the new PIN again" inputMode="numeric" autoComplete="off" value={again} onChange={(e) => setAgain(digits(e.target.value, 4))} error={tried && again !== next ? "The two PINs are not the same" : undefined} />
          {save.isError && (
            <Note icon={CircleAlert} tone="bad">
              {errorText(save.error) || "That didn't save. Please try again."}
            </Note>
          )}
          <Button type="submit" busy={save.isPending}>
            Save my PIN
          </Button>
          <Link href="/user/settings/reset-transaction-pin" className="inline-flex min-h-[44px] items-center justify-center text-sm font-semibold text-primary hover:underline">
            Forgot PIN?
          </Link>
        </form>
      </Card>
    </Narrow>
  );
};

export default ChangePin;
