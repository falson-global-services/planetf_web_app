import { redirect } from "next/navigation";

/** Old links still work. */
export default function Page() {
  redirect("/user/commission/commission-list");
}
