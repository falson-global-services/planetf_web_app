import { redirect } from "next/navigation";

/** This page only ever showed the transactions. */
export default function Page() {
  redirect("/user/transactions");
}
