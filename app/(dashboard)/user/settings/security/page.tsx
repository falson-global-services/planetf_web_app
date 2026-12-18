import { redirect } from "next/navigation";

/** Security is on the settings page. Old links still work. */
export default function Page() {
  redirect("/user/settings");
}
