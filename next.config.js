// The gift voucher pages live on the backend. People redeeming a gift don't need an account,
// and these redirects run before middleware.ts, so they never reach the login check.
// Temporary (307) so they can be changed later without browsers remembering the old address.
const GIFT_PAGES = "https://planetf.com.ng";

/** @type {import('next').NextConfig} */
const nextConfig = {
    async redirects() {
      return [
        { source: "/r", destination: `${GIFT_PAGES}/r`, permanent: false },
        { source: "/r/:code([A-Za-z0-9-]+)", destination: `${GIFT_PAGES}/r/:code`, permanent: false },
        { source: "/g/:code([A-Za-z0-9-]+)", destination: `${GIFT_PAGES}/g/:code`, permanent: false },
        // This page was an unfinished copy of the airtime form; the PIN switch is on the settings page.
        { source: "/user/settings/enable-transaction-pin", destination: "/user/settings", permanent: false },
      ];
    },
    images: {
      domains: [
        "via.placeholder.com",
        "images.pexels.com",
        "avatars.githubusercontent.com",
        "e7.pngegg.com",
        "softconnet.com.ng",
        "i.pravatar.cc"
      ],
    },
  };
  
  module.exports = nextConfig;
  