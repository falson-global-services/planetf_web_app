/** @type {import('next').NextConfig} */
const nextConfig = {
    async redirects() {
      return [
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
  