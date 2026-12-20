export const BASE_URL = process.env.NEXT_PUBLIC_PLANETF_API;
export const BASE_URL_V3 = process.env.NEXT_PUBLIC_PLANETF_API_V3;
// KYC sits beside /v2 on the same server.
export const API_ROOT = BASE_URL?.replace(/\/v2\/?$/, "");
