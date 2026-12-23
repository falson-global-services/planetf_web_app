/** @type {import('next').NextConfig} */
const nextConfig = {
    async redirects() {
      return [
        // This page was an unfinished copy of the airtime form; the PIN switch is on the settings page.
        { source: "/user/settings/enable-transaction-pin", destination: "/user/settings", permanent: false },
        // Pages that were empty, broken or copies of another one
        { source: "/user/betting", destination: "/user/buy-airtime", permanent: false },
        { source: "/user/buy-datapin", destination: "/user/buy-data", permanent: false },
        { source: "/user/auto-buy", destination: "/user/never-run-out", permanent: false },
        { source: "/user/beneficiary", destination: "/user/my-people", permanent: false },
        { source: "/user/promocode", destination: "/user/transactions", permanent: false },
        { source: "/user/commission", destination: "/user/commission/commission-list", permanent: false },
        { source: "/user/settings/security", destination: "/user/settings", permanent: false },
        { source: "/user/fundwallet/:method", destination: "/user/fundwallet", permanent: false },
        // The CG wallet is closed for now. To open it again: remove these three, and list the pages in components/shell/menu.ts
        { source: "/user/cgwallet", destination: "/user/fundwallet", permanent: false },
        { source: "/user/cgtransfer", destination: "/user/fundwallet", permanent: false },
        { source: "/user/cgBundles", destination: "/user/fundwallet", permanent: false },
        { source: "/kyc", destination: "/user/kyc", permanent: false },
        { source: "/kyc-verify", destination: "/user/kyc", permanent: false },
        { source: "/identity-verify", destination: "/user/kyc", permanent: false },
      ];
    },
    images: {
      domains: [
        "via.placeholder.com",
        "images.pexels.com",
        "avatars.githubusercontent.com",
        "e7.pngegg.com",
        "planetf.com.ng",
        "i.pravatar.cc"
      ],
    },
  };
  
  module.exports = nextConfig;
  