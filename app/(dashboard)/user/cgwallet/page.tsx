"use client";

import { ButtonLink, Card, CardHead, Chevron, Empty, LoadFailed, Logo, Note, Page, Row, Rows, Skeleton } from "@/components/calm/ui";
import { useBulkHistory, useBulkWallets } from "@/hooks/queries/useBulkData";
import { shortDate } from "@/utils/transactions";
import { Plus, Wifi } from "lucide-react";

const BulkWallet = () => {
  const wallets = useBulkWallets();
  const history = useBulkHistory();

  return (
    <Page className="lg:!grid lg:grid-cols-[minmax(0,1.9fr)_minmax(300px,1fr)] lg:items-start">
      <Card className="pb-4">
        <CardHead title="Your stock" />
        <Note>Resellers buy data in bulk at a lower price, then sell it to customers.</Note>
        {wallets.isError ? (
          <LoadFailed what="Your stock" onRetry={() => wallets.refetch()} />
        ) : !wallets.data ? (
          <Skeleton className="my-3 h-40" />
        ) : !wallets.data.length ? (
          <Empty icon={Wifi} title="No bulk data wallet yet">
            Become a reseller to buy data in bulk.
          </Empty>
        ) : (
          <>
            <Rows className="mt-1">
              {wallets.data.map((w) => {
                const [network, ...type] = w.name.split(" ");
                return (
                  <Row
                    key={w.id ?? w.name}
                    href={`/user/cgBundles?network=${encodeURIComponent(network)}&type=${encodeURIComponent(type.join(" "))}`}
                    lead={<Logo name={w.name} />}
                    title={w.name.replace(/_/g, " ")}
                    end={
                      <>
                        <span className="shrink-0 font-semibold tabular-nums">{Number(w.balance).toLocaleString("en-NG")} GB</span>
                        <Chevron />
                      </>
                    }
                  />
                );
              })}
            </Rows>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <ButtonLink href="/user/cgBundles" className="!px-3">
                <Plus size={18} aria-hidden="true" /> Buy stock
              </ButtonLink>
              <ButtonLink look="line" href="/user/cgtransfer" className="!px-3">
                Transfer
              </ButtonLink>
            </div>
          </>
        )}
      </Card>
      <Card className="pb-1.5">
        <CardHead title="Transfers" />
        {history.isError ? (
          <LoadFailed what="This list" onRetry={() => history.refetch()} />
        ) : !history.data ? (
          <Skeleton className="my-3 h-12" />
        ) : !history.data.length ? (
          <p className="py-3 text-pf-muted">Nothing yet. Bulk data you send or receive will show here.</p>
        ) : (
          <Rows>
            {[...history.data]
              .sort((a, b) => Number(b.id) - Number(a.id))
              .slice(0, 20)
              .map((t) => {
                const sent = / to /i.test(t.description);
                return (
                  <Row
                    key={t.id}
                    wrap
                    lead={<Logo name={t.description} size={36} />}
                    title={t.description.replace(/([A-Z])_([A-Z])/g, "$1 $2")}
                    sub={shortDate(t.created_at)}
                    end={
                      <span className="shrink-0 font-semibold tabular-nums">
                        {sent ? "-" : "+"}
                        {Number(t.amount).toLocaleString("en-NG")} GB
                      </span>
                    }
                  />
                );
              })}
          </Rows>
        )}
      </Card>
    </Page>
  );
};

export default BulkWallet;
