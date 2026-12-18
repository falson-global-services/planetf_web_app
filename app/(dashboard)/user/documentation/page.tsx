"use client";

import { ButtonLink, Card, CardHead, CopyButton, IconTile, Narrow, Note, Row, Skeleton } from "@/components/calm/ui";
import { PasswordField } from "@/components/calm/PasswordField";
import { useUser } from "@/hooks/auth/useUser";
import { useToken } from "@/hooks/auth/useToken";
import { ExternalLink, FileText, ShieldAlert } from "lucide-react";

const Documentation = () => {
  const { token } = useToken();
  const { data: user, isPending } = useUser();
  const key = user?.user?.api_key?.trim();

  return (
    <Narrow>
      <Card flush>
        <Row
          href="https://documenter.getpostman.com/view/9781740/UzXKWymx"
          newTab
          wrap
          lead={<IconTile icon={FileText} />}
          title="Read the documentation"
          sub="How to connect your website or app"
          end={<ExternalLink size={18} className="shrink-0 text-pf-muted" aria-hidden="true" />}
        />
      </Card>
      {/* Anyone can read this page, so it must also work without an account */}
      {token && (
        <Card className="flex flex-col gap-3">
          <CardHead title="Your API key" />
          {isPending ? (
            <Skeleton className="h-[52px]" />
          ) : key ? (
            <>
              <div className="flex items-end gap-2">
                <PasswordField label="API key" readOnly autoComplete="off" value={key} className="flex-1" />
                <span className="pb-1">
                  <CopyButton text={key} label="Copy API key" />
                </span>
              </div>
              <Note icon={ShieldAlert}>Never share this key. Anyone who has it can spend from your wallet.</Note>
            </>
          ) : (
            <>
              <p className="text-pf-muted">API keys are for resellers. Upgrade, and your key shows here once we approve you.</p>
              <ButtonLink href="/user/upgrade">Become a reseller</ButtonLink>
            </>
          )}
        </Card>
      )}
    </Narrow>
  );
};

export default Documentation;
