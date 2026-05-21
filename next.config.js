/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // Harita kütüphanesi (Leaflet) yalnızca tarayıcı tarafında çalıştığından
  // SSR'de hata vermemesi için ilgili modüller dinamik import edilir.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  // Üretim build'inde kaynak haritaları kapatılarak bundle boyutu küçültülür.
  productionBrowserSourceMaps: false,
};

module.exports = nextConfig;
