import { redirect } from "next/navigation";

/** Saved people live on My People. */
export default function Page() {
  redirect("/user/my-people");
}
