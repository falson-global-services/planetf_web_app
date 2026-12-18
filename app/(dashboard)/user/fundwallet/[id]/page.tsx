import { redirect } from "next/navigation";

/** Every account number is on one page now. Old links still work. */
export default function Page() {
  redirect("/user/fundwallet");
}
