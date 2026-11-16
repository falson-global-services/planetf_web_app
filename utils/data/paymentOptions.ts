import type { PaymentWallet } from "@/types/data";

const MAIN_WALLET = "wallet";

/**
 * Which wallets can pay for a plan.
 *
 * Returns the wallet-name fragments that are allowed *in addition to* the main
 * wallet, or `null` when the plan/network is unknown (nothing is allowed).
 *
 * Within a network the first matching rule wins. This mirrors the behaviour of
 * the original if-chain in buy-data/page.tsx exactly.
 */
type Rule = { planIncludes: string; wallet: string };

const NETWORK_RULES: Record<string, Rule[]> = {
  MTN: [
    { planIncludes: "SME", wallet: "MTN SME" },
    { planIncludes: "CG", wallet: "MTN CG" },
    { planIncludes: "DG", wallet: "MTN DG" },
    { planIncludes: "AWOOF", wallet: "MTN AWOOF" },
  ],
  AIRTEL: [
    { planIncludes: "CG", wallet: "AIRTEL CG" },
    { planIncludes: "DG", wallet: "AIRTEL DG" },
  ],
};

/** Networks whose wallet is simply named after the network. */
const NETWORK_WALLETS: Record<string, string> = {
  GLO: "GLO",
  "GLO CG": "GLO CG",
  "9MOBILE": "9MOBILE",
  "9MOBILE SME": "9MOBILE SME",
};

const allowedWalletFragments = (
  network: string | undefined,
  planName: string | undefined,
): string[] | null => {
  if (!network) return null;

  const rules = NETWORK_RULES[network];
  if (rules) {
    const rule = rules.find((r) => planName?.includes(r.planIncludes));
    return rule ? [rule.wallet] : [];
  }

  const wallet = NETWORK_WALLETS[network];
  return wallet ? [wallet] : null;
};

export const getPaymentWallets = (
  wallets: PaymentWallet[],
  plan: { network?: string; name?: string } | null | undefined,
): PaymentWallet[] => {
  const fragments = allowedWalletFragments(plan?.network, plan?.name);
  if (!fragments) return [];

  return wallets.filter(
    (w) =>
      w.name.includes(MAIN_WALLET) ||
      fragments.some((fragment) => w.name.includes(fragment)),
  );
};
