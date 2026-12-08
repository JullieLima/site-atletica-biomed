/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Imagens guardadas no Supabase Storage
      { protocol: "https", hostname: "**.supabase.co" },
    ],
  },
};

export default nextConfig;
