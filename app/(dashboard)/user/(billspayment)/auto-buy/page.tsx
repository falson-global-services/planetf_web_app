import { redirect } from "next/navigation";

/** Never run out took over from this empty page. */
export default function Page() {
  redirect("/user/never-run-out");
}
