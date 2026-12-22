export type UserProfile = {
  _id: string;
  news: string;
  user: {
    email_valid: number;
    photo: string;
    user_name: string;
    full_name: string;
    status: string;
    referral_plan: string;
    bvn: boolean;
    nin: boolean;
    email: string;
    phoneno: string;
    address: string;
    dob: string;
    gender: string;
    api_key: string;
    twofa: number
    pin_enabled: number
    pin: string
    /** from the server: 1 when the customer must do KYC before buying anything */
    kyc_required?: number
    kyc_reason?: string | null
    /** from the server: 1 when services other than airtime, data, electricity and TV need a BVN first */
    bvn_needed?: number
  };
  balances: {
    wallet: string;
    bonus: string;
    points: string;
    agent_commision: string;
    general_market: string;
  };
  others: {
    banner: string;
    reseller_terms: string;
    reseller_fee: string;
    budpay_funding_message: string;
    paylony_funding_message: string;
    monnify_funding_message: string;
    force_kyc_update: string;
  };
  payment: {
    fund_rave_key: string;
    fund_monnify_apikey: string;
    fund_monnify_contractcode: string;
    fund_paystack_secret: string;
    fund_budpay_secret: string;
    monnify_funding_charges: string;
    monnify_funding_message: string;
    budpay_funding_charges: string;
    budpay_funding_message: string;
    paylony_funding_charges: string;
    paylony_funding_message: string;
    funding_charges: string;
    fund_budpay: string;
    fund_paystack: string;
    fund_monnify: string;
    fund_flutterwave: string;
  };
};

export interface FaqData {
  id: number;
  title: string;
  content: string;
  status: number;
  created_at: Date;
  updated_at: Date;
}

export interface SliderData {
  id: number;
  name: string;
  image: string;
  action: string;
  created_at: Date;
  updated_at: Date;
}

export type FaqDataArray = FaqData[];
