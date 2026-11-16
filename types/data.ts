/** A single purchasable data plan, as returned by `GET /data/{network}/{category}`. */
export interface DataPlan {
  coded: string;
  name: string;
  network: string;
  price: string;
}

/** A plan category (e.g. SME, CG, DG) for one network. */
export interface DataPlanGroup {
  product_code: string;
  network: string;
}

/** A wallet the user can pay from: the main wallet or one of the CG wallets. */
export interface PaymentWallet {
  name: string;
  balance: string;
}
