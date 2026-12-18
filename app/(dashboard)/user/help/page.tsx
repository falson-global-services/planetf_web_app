import { Page } from "@/components/calm/ui";
import { FollowUs, Questions, TalkToUs } from "@/components/Help";

export default function Help() {
  return (
    <Page className="lg:!grid lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)] lg:items-start">
      <div className="flex min-w-0 flex-col gap-3.5 lg:gap-5">
        <TalkToUs />
        <Questions />
      </div>
      <FollowUs />
    </Page>
  );
}
